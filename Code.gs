/**
 * ============================================================================
 * Christmas Pixel World — Google Apps Script Backend (Code.gs)
 * ============================================================================
 * Handles automated Google Sheets + Google Drive database setup and JSON API
 * endpoints for:
 *   - Visitors
 *   - Selected_Objects
 *   - Drawings (PNG uploads stored in Google Drive)
 *   - Submissions
 *   - Settings
 *
 * Deployment settings in Google Apps Script:
 *   - Execute as: Me
 *   - Who has access: Anyone
 *
 * Security & Privacy:
 *   - Spreadsheet ID and Drive Folder ID are stored in Script Properties,
 *     never exposed to the frontend.
 *   - Only individual uploaded PNG files are shared via link (VIEW only);
 *     the Drive folder itself remains private.
 * ============================================================================
 */

var DB_CONFIG = {
  SPREADSHEET_NAME: "Christmas Pixel World — Database",
  DRIVE_FOLDER_NAME: "Christmas Pixel World — Drawings",
  MAX_RAW_POST_BYTES: 3 * 1024 * 1024, // 3 MB max raw JSON request size
  MAX_IMAGE_BYTES: 2 * 1024 * 1024, // 2 MB max decoded PNG size
  MAX_BASE64_LENGTH: Math.ceil((2 * 1024 * 1024) * 4 / 3) + 128,
  MAX_SELECTED_OBJECTS: 20,
  MAX_NAME_LENGTH: 80,
  MAX_BLESSING_LENGTH: 300,
  MAX_URL_LENGTH: 500,
  PROP_SPREADSHEET_ID: "CHRISTMAS_SPREADSHEET_ID",
  PROP_FOLDER_ID: "CHRISTMAS_DRIVE_FOLDER_ID",
  SHEETS: {
    VISITORS: {
      name: "Visitors",
      headers: [
        "visitor_id",
        "visitor_name",
        "created_at",
        "updated_at",
        "session_status"
      ]
    },
    SELECTED_OBJECTS: {
      name: "Selected_Objects",
      headers: [
        "selection_id",
        "visitor_id",
        "object_id",
        "object_name",
        "blessing_text",
        "selected_at"
      ]
    },
    DRAWINGS: {
      name: "Drawings",
      headers: [
        "drawing_id",
        "visitor_id",
        "drive_file_id",
        "image_url",
        "file_name",
        "mime_type",
        "created_at"
      ]
    },
    SUBMISSIONS: {
      name: "Submissions",
      headers: [
        "submission_id",
        "visitor_id",
        "visitor_name",
        "selected_objects_json",
        "drawing_file_id",
        "drawing_url",
        "completed_at",
        "submission_status"
      ]
    },
    SETTINGS: {
      name: "Settings",
      headers: [
        "setting_key",
        "setting_value"
      ]
    }
  }
};

/**
 * Automated database setup.
 * Run this once manually from the Google Apps Script Editor before deploying.
 * Safe to re-run: avoids creating duplicate spreadsheets, sheets, or folders.
 *
 * @return {Object} Summary containing spreadsheetUrl and folderUrl.
 */
function setupDatabase() {
  var props = PropertiesService.getScriptProperties();

  // 1. Locate or create Spreadsheet
  var spreadsheet = null;
  var savedSsId = props.getProperty(DB_CONFIG.PROP_SPREADSHEET_ID);
  if (savedSsId) {
    try {
      spreadsheet = SpreadsheetApp.openById(savedSsId);
    } catch (err) {
      spreadsheet = null;
    }
  }

  if (!spreadsheet) {
    var existingFiles = DriveApp.getFilesByName(DB_CONFIG.SPREADSHEET_NAME);
    while (existingFiles.hasNext()) {
      var candidate = existingFiles.next();
      if (!candidate.isTrashed() &&
          candidate.getMimeType() === MimeType.GOOGLE_SHEETS) {
        spreadsheet = SpreadsheetApp.openById(candidate.getId());
        break;
      }
    }
  }

  if (!spreadsheet) {
    spreadsheet = SpreadsheetApp.create(DB_CONFIG.SPREADSHEET_NAME);
  }

  var spreadsheetId = spreadsheet.getId();
  props.setProperty(DB_CONFIG.PROP_SPREADSHEET_ID, spreadsheetId);

  // 2. Create all five sheets with formatted headers
  var sheetKeys = Object.keys(DB_CONFIG.SHEETS);
  for (var i = 0; i < sheetKeys.length; i++) {
    var spec = DB_CONFIG.SHEETS[sheetKeys[i]];
    ensureSheetWithHeaders_(spreadsheet, spec.name, spec.headers);
  }

  // Remove default "Sheet1" if it is still empty and unused
  var defaultSheet = spreadsheet.getSheetByName("Sheet1");
  if (defaultSheet && spreadsheet.getSheets().length > 1 && defaultSheet.getLastRow() === 0) {
    spreadsheet.deleteSheet(defaultSheet);
  }

  // Seed default Settings rows if only header exists
  var settingsSheet = spreadsheet.getSheetByName(DB_CONFIG.SHEETS.SETTINGS.name);
  if (settingsSheet && settingsSheet.getLastRow() <= 1) {
    var nowIso = new Date().toISOString();
    settingsSheet.getRange(2, 1, 4, 2).setValues([
      ["app_name", "A Little Christmas Gift for You"],
      ["max_image_bytes", String(DB_CONFIG.MAX_IMAGE_BYTES)],
      ["drive_folder_name", DB_CONFIG.DRIVE_FOLDER_NAME],
      ["initialized_at", nowIso]
    ]);
  }

  // 3. Locate or create Google Drive folder for drawings (keep folder private)
  var folder = null;
  var savedFolderId = props.getProperty(DB_CONFIG.PROP_FOLDER_ID);
  if (savedFolderId) {
    try {
      var existingFolder = DriveApp.getFolderById(savedFolderId);
      if (!existingFolder.isTrashed()) {
        folder = existingFolder;
      }
    } catch (err2) {
      folder = null;
    }
  }

  if (!folder) {
    var matchingFolders = DriveApp.getFoldersByName(DB_CONFIG.DRIVE_FOLDER_NAME);
    while (matchingFolders.hasNext()) {
      var candidateFolder = matchingFolders.next();
      if (!candidateFolder.isTrashed()) {
        folder = candidateFolder;
        break;
      }
    }
  }

  if (!folder) {
    folder = DriveApp.createFolder(DB_CONFIG.DRIVE_FOLDER_NAME);
  }

  var folderId = folder.getId();
  props.setProperty(DB_CONFIG.PROP_FOLDER_ID, folderId);

  var result = {
    success: true,
    message: "Christmas Pixel World database setup completed.",
    spreadsheetUrl: spreadsheet.getUrl(),
    folderUrl: folder.getUrl()
  };

  Logger.log("Database setup complete!");
  Logger.log("Spreadsheet URL: " + result.spreadsheetUrl);
  Logger.log("Drawings Folder URL: " + result.folderUrl);

  return result;
}

/**
 * Ensures a sheet exists with the exact header row and clean styling.
 */
function ensureSheetWithHeaders_(spreadsheet, sheetName, headers) {
  var sheet = spreadsheet.getSheetByName(sheetName);
  if (!sheet) {
    sheet = spreadsheet.insertSheet(sheetName);
  }

  var needsHeaders = sheet.getLastRow() === 0;
  if (!needsHeaders) {
    var firstRow = sheet.getRange(1, 1, 1, headers.length).getValues()[0];
    var matches = true;
    for (var i = 0; i < headers.length; i++) {
      if (String(firstRow[i]).trim() !== headers[i]) {
        matches = false;
        break;
      }
    }
    if (!matches && sheet.getLastRow() === 1 && String(firstRow[0]).trim() === "") {
      needsHeaders = true;
    }
  }

  if (needsHeaders) {
    var headerRange = sheet.getRange(1, 1, 1, headers.length);
    headerRange.setValues([headers]);
    headerRange
      .setBackground("#182A43")
      .setFontColor("#FFFDF7")
      .setFontWeight("bold")
      .setHorizontalAlignment("center");
    sheet.setFrozenRows(1);
    for (var c = 1; c <= headers.length; c++) {
      sheet.autoResizeColumn(c);
    }
  }

  return sheet;
}

/**
 * Generates a unique ID with an optional prefix.
 */
function generateUniqueId(prefix) {
  var raw = Utilities.getUuid().replace(/-/g, "").slice(0, 16);
  return prefix ? prefix + "_" + raw : raw;
}

/**
 * HTTP GET handler.
 * Supports:
 *   ?action=health
 *
 * Note: getVisitorData and getSubmissionData are kept internal-only
 * (callable from the Apps Script Editor) and are intentionally NOT exposed
 * over unauthenticated public HTTP endpoints.
 */
function doGet(e) {
  try {
    var params = (e && e.parameter) ? e.parameter : {};
    var action = String(params.action || "health").trim();

    if (action === "health") {
      var configured = isDatabaseConfigured_();
      return jsonResponse_({
        success: true,
        status: "ok",
        configured: configured,
        message: configured
          ? "Christmas Pixel World API is ready."
          : "Database not initialized yet. Run setupDatabase() in Apps Script."
      });
    }

    if (action === "getVisitorData" || action === "getSubmissionData") {
      return jsonResponse_({
        success: false,
        error: "PUBLIC_ACCESS_DISABLED",
        message: "Visitor and submission records cannot be queried over public HTTP."
      });
    }

    return jsonResponse_({
      success: false,
      error: "INVALID_ACTION",
      message: "Unsupported GET action: " + action
    });
  } catch (err) {
    return jsonResponse_({
      success: false,
      error: "SERVER_ERROR",
      message: err && err.message ? err.message : String(err)
    });
  }
}

/**
 * HTTP POST handler.
 * Accepts JSON stringified body (sent as text/plain;charset=utf-8 to avoid
 * CORS preflight issues on static hosts such as GitHub Pages).
 */
function doPost(e) {
  try {
    if (!e || !e.postData || !e.postData.contents) {
      return jsonResponse_({
        success: false,
        error: "EMPTY_REQUEST",
        message: "Request body is empty."
      });
    }

    var rawContents = String(e.postData.contents);
    if (rawContents.length > DB_CONFIG.MAX_RAW_POST_BYTES) {
      return jsonResponse_({
        success: false,
        error: "PAYLOAD_TOO_LARGE",
        message: "Request payload exceeds the maximum allowed size."
      });
    }

    var payload;
    try {
      payload = JSON.parse(rawContents);
    } catch (parseErr) {
      return jsonResponse_({
        success: false,
        error: "INVALID_JSON",
        message: "Request body must be valid JSON."
      });
    }

    if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
      return jsonResponse_({
        success: false,
        error: "INVALID_PAYLOAD",
        message: "Payload must be a JSON object."
      });
    }

    var action = sanitizeText_(payload.action, 40);
    if (!action) {
      return jsonResponse_({
        success: false,
        error: "MISSING_ACTION",
        message: "The 'action' field is required."
      });
    }

    var result;
    switch (action) {
      case "saveVisitor":
        result = saveVisitor(payload);
        break;
      case "saveSelectedObjects":
        result = saveSelectedObjects(payload);
        break;
      case "saveDrawing":
        result = saveDrawing(payload);
        break;
      case "saveSubmission":
        result = saveSubmission(payload);
        break;
      case "getVisitorData":
      case "getSubmissionData":
        result = {
          success: false,
          error: "PUBLIC_ACCESS_DISABLED",
          message: "Visitor and submission records cannot be queried over public HTTP."
        };
        break;
      default:
        result = {
          success: false,
          error: "INVALID_ACTION",
          message: "Unsupported POST action: " + action
        };
    }

    return jsonResponse_(result);
  } catch (err) {
    return jsonResponse_({
      success: false,
      error: "SERVER_ERROR",
      message: err && err.message ? err.message : String(err)
    });
  }
}

/**
 * Creates or updates a visitor row in the Visitors sheet.
 * Rejects modifications once the visitor record has reached "completed" status.
 */
function saveVisitor(data) {
  var visitorName = sanitizeSheetCell_(data && data.visitor_name, DB_CONFIG.MAX_NAME_LENGTH);
  if (!visitorName) {
    return {
      success: false,
      error: "VALIDATION_ERROR",
      message: "visitor_name is required and cannot be empty."
    };
  }

  var visitorId = sanitizeId_(data && data.visitor_id) || generateUniqueId("vis");
  var requestedStatus = sanitizeText_(data && data.session_status, 40);
  var allowedStatuses = { active: true, selecting: true, drawing_saved: true };
  var sessionStatus = allowedStatuses[requestedStatus] ? requestedStatus : "active";
  var nowIso = new Date().toISOString();

  var lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    var ss = getConfiguredSpreadsheet_();
    var sheet = getRequiredSheet_(ss, DB_CONFIG.SHEETS.VISITORS.name);

    var existingRowIndex = findRowIndexByColumn_(sheet, 1, visitorId);
    if (existingRowIndex > 1) {
      var existingStatus = String(sheet.getRange(existingRowIndex, 5).getValue() || "").trim().toLowerCase();
      if (existingStatus === "completed") {
        return {
          success: false,
          error: "VISITOR_COMPLETED",
          message: "Completed visitor records cannot be overwritten."
        };
      }

      var existingCreatedAt = sheet.getRange(existingRowIndex, 3).getValue() || nowIso;
      sheet.getRange(existingRowIndex, 1, 1, 5).setValues([[
        visitorId,
        visitorName,
        existingCreatedAt,
        nowIso,
        sessionStatus
      ]]);
      return {
        success: true,
        updated: true,
        visitor_id: visitorId,
        visitor_name: visitorName,
        created_at: String(existingCreatedAt),
        updated_at: nowIso,
        session_status: sessionStatus
      };
    }

    sheet.appendRow([
      visitorId,
      visitorName,
      nowIso,
      nowIso,
      sessionStatus
    ]);

    return {
      success: true,
      updated: false,
      visitor_id: visitorId,
      visitor_name: visitorName,
      created_at: nowIso,
      updated_at: nowIso,
      session_status: sessionStatus
    };
  } finally {
    lock.releaseLock();
  }
}

/**
 * Saves selected Christmas objects for a visitor (1 row per selected object).
 * Replaces prior selections for the same visitor_id so back-navigation edits
 * stay clean and free of stale duplicates.
 */
function saveSelectedObjects(data) {
  var visitorId = sanitizeId_(data && data.visitor_id);
  if (!visitorId) {
    return {
      success: false,
      error: "VALIDATION_ERROR",
      message: "visitor_id is required."
    };
  }

  var objects = data && data.objects;
  if (!Array.isArray(objects) || objects.length === 0) {
    return {
      success: false,
      error: "VALIDATION_ERROR",
      message: "At least one selected object is required."
    };
  }

  if (objects.length > DB_CONFIG.MAX_SELECTED_OBJECTS) {
    return {
      success: false,
      error: "PAYLOAD_TOO_LARGE",
      message: "Too many selected objects provided."
    };
  }

  var nowIso = new Date().toISOString();
  var seenObjectIds = {};
  var normalizedRows = [];
  var savedItems = [];

  for (var i = 0; i < objects.length; i++) {
    var item = objects[i];
    if (!item || typeof item !== "object") continue;

    var objectId = sanitizeId_(item.object_id || item.id);
    var objectName = sanitizeSheetCell_(item.object_name || item.name, DB_CONFIG.MAX_NAME_LENGTH);
    var blessingText = sanitizeSheetCell_(item.blessing_text || item.wish, DB_CONFIG.MAX_BLESSING_LENGTH);

    if (!objectId || !objectName) {
      return {
        success: false,
        error: "VALIDATION_ERROR",
        message: "Each selected object must include object_id and object_name."
      };
    }

    if (seenObjectIds[objectId]) continue;
    seenObjectIds[objectId] = true;

    var selectionId = generateUniqueId("sel");
    normalizedRows.push([
      selectionId,
      visitorId,
      objectId,
      objectName,
      blessingText,
      nowIso
    ]);
    savedItems.push({
      selection_id: selectionId,
      visitor_id: visitorId,
      object_id: objectId,
      object_name: objectName,
      blessing_text: blessingText,
      selected_at: nowIso
    });
  }

  if (normalizedRows.length === 0) {
    return {
      success: false,
      error: "VALIDATION_ERROR",
      message: "No valid objects provided."
    };
  }

  var lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    var ss = getConfiguredSpreadsheet_();
    if (isVisitorCompleted_(ss, visitorId)) {
      return {
        success: false,
        error: "VISITOR_COMPLETED",
        message: "Completed visitor selections cannot be overwritten."
      };
    }

    var sheet = getRequiredSheet_(ss, DB_CONFIG.SHEETS.SELECTED_OBJECTS.name);

    // Delete previous rows for this visitor_id from bottom to top
    deleteRowsByColumnValue_(sheet, 2, visitorId);

    var startRow = sheet.getLastRow() + 1;
    sheet.getRange(startRow, 1, normalizedRows.length, 6).setValues(normalizedRows);

    // Update visitor timestamp if visitor exists
    touchVisitor_(ss, visitorId, "selecting", nowIso);

    return {
      success: true,
      visitor_id: visitorId,
      count: savedItems.length,
      selections: savedItems
    };
  } finally {
    lock.releaseLock();
  }
}

/**
 * Decodes a Base64 PNG image, uploads it to the configured Google Drive folder,
 * sets per-file link viewing permission, and logs the record in the Drawings sheet.
 */
function saveDrawing(data) {
  var visitorId = sanitizeId_(data && data.visitor_id);
  if (!visitorId) {
    return {
      success: false,
      error: "VALIDATION_ERROR",
      message: "visitor_id is required."
    };
  }

  var mimeType = String((data && data.mime_type) || "image/png").trim().toLowerCase();
  if (mimeType !== "image/png") {
    return {
      success: false,
      error: "INVALID_MIME_TYPE",
      message: "Only image/png drawings are allowed."
    };
  }

  var rawBase64 = String((data && data.image_base64) || "").trim();
  if (!rawBase64) {
    return {
      success: false,
      error: "VALIDATION_ERROR",
      message: "image_base64 is required."
    };
  }

  // Validate Base64 payload length and characters BEFORE decoding
  if (rawBase64.length > DB_CONFIG.MAX_BASE64_LENGTH + 32) {
    return {
      success: false,
      error: "IMAGE_TOO_LARGE",
      message: "Encoded PNG payload exceeds the maximum allowed size."
    };
  }

  // Strip optional data URL prefix
  var base64Body = rawBase64.replace(/^data:image\/png;base64,/i, "");
  if (!base64Body || base64Body.length > DB_CONFIG.MAX_BASE64_LENGTH) {
    return {
      success: false,
      error: "IMAGE_TOO_LARGE",
      message: "PNG Base64 data is empty or exceeds the 2 MB limit."
    };
  }

  if (!/^[A-Za-z0-9+/]+={0,2}$/.test(base64Body) || base64Body.length % 4 !== 0) {
    return {
      success: false,
      error: "INVALID_BASE64",
      message: "image_base64 is not valid Base64."
    };
  }

  var decodedBytes;
  try {
    decodedBytes = Utilities.base64Decode(base64Body);
  } catch (decodeErr) {
    return {
      success: false,
      error: "INVALID_BASE64",
      message: "Could not decode image Base64 payload."
    };
  }

  if (!decodedBytes || decodedBytes.length === 0) {
    return {
      success: false,
      error: "EMPTY_IMAGE",
      message: "Decoded image is empty."
    };
  }

  if (decodedBytes.length > DB_CONFIG.MAX_IMAGE_BYTES) {
    return {
      success: false,
      error: "IMAGE_TOO_LARGE",
      message: "PNG image exceeds the 2 MB size limit."
    };
  }

  // Verify PNG magic bytes: 89 50 4E 47 0D 0A 1A 0A (signed in Apps Script: -119, 80, 78, 71, 13, 10, 26, 10)
  if (!isValidPngSignature_(decodedBytes)) {
    return {
      success: false,
      error: "INVALID_PNG_SIGNATURE",
      message: "Uploaded bytes do not form a valid PNG image."
    };
  }

  var nowIso = new Date().toISOString();
  var drawingId = generateUniqueId("drw");
  var requestedName = sanitizeFileName_(data && data.file_name) ||
    ("christmas-drawing-" + visitorId + "-" + drawingId + ".png");
  if (!/\.png$/i.test(requestedName)) {
    requestedName += ".png";
  }

  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var ss = getConfiguredSpreadsheet_();
    if (isVisitorCompleted_(ss, visitorId)) {
      return {
        success: false,
        error: "VISITOR_COMPLETED",
        message: "Completed visitor records cannot accept new drawings."
      };
    }

    var sheet = getRequiredSheet_(ss, DB_CONFIG.SHEETS.DRAWINGS.name);
    var folder = getConfiguredDriveFolder_();

    var blob = Utilities.newBlob(decodedBytes, "image/png", requestedName);
    var driveFile;
    try {
      driveFile = folder.createFile(blob);
      driveFile.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
    } catch (driveErr) {
      return {
        success: false,
        error: "DRIVE_UPLOAD_FAILED",
        message: "Failed to upload PNG to Google Drive: " +
          (driveErr && driveErr.message ? driveErr.message : String(driveErr))
      };
    }

    var fileId = driveFile.getId();
    var imageUrl = "https://drive.google.com/file/d/" + fileId + "/view";

    sheet.appendRow([
      drawingId,
      visitorId,
      fileId,
      imageUrl,
      requestedName,
      "image/png",
      nowIso
    ]);

    touchVisitor_(ss, visitorId, "drawing_saved", nowIso);

    return {
      success: true,
      drawing_id: drawingId,
      visitor_id: visitorId,
      drive_file_id: fileId,
      image_url: imageUrl,
      file_name: requestedName,
      mime_type: "image/png",
      created_at: nowIso
    };
  } finally {
    lock.releaseLock();
  }
}

/**
 * Records the final submission in the Submissions sheet.
 * Verifies the drawing exists and prevents duplicate completed submissions.
 */
function saveSubmission(data) {
  var visitorId = sanitizeId_(data && data.visitor_id);
  var visitorName = sanitizeSheetCell_(data && data.visitor_name, DB_CONFIG.MAX_NAME_LENGTH);
  var drawingFileId = sanitizeId_(data && data.drawing_file_id);
  var drawingUrl = sanitizeText_(data && data.drawing_url, DB_CONFIG.MAX_URL_LENGTH);
  var selectedObjects = (data && Array.isArray(data.selected_objects)) ? data.selected_objects : [];

  if (!visitorId || !visitorName) {
    return {
      success: false,
      error: "VALIDATION_ERROR",
      message: "visitor_id and visitor_name are required."
    };
  }

  if (!drawingFileId || !drawingUrl || !isValidDriveViewUrl_(drawingUrl)) {
    return {
      success: false,
      error: "MISSING_DRAWING",
      message: "A valid Google Drive drawing URL is required before completing submission."
    };
  }

  if (selectedObjects.length === 0 || selectedObjects.length > DB_CONFIG.MAX_SELECTED_OBJECTS) {
    return {
      success: false,
      error: "MISSING_SELECTIONS",
      message: "Between 1 and " + DB_CONFIG.MAX_SELECTED_OBJECTS + " selected Christmas objects are required."
    };
  }

  var sanitizedObjects = [];
  for (var k = 0; k < selectedObjects.length; k++) {
    var sel = selectedObjects[k];
    if (!sel || typeof sel !== "object") continue;
    var sId = sanitizeId_(sel.object_id || sel.id);
    var sName = sanitizeSheetCell_(sel.object_name || sel.name, DB_CONFIG.MAX_NAME_LENGTH);
    var sWish = sanitizeSheetCell_(sel.blessing_text || sel.wish, DB_CONFIG.MAX_BLESSING_LENGTH);
    if (sId && sName) {
      sanitizedObjects.push({
        object_id: sId,
        object_name: sName,
        blessing_text: sWish
      });
    }
  }

  if (sanitizedObjects.length === 0) {
    return {
      success: false,
      error: "MISSING_SELECTIONS",
      message: "No valid selected Christmas objects provided."
    };
  }

  var lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    var ss = getConfiguredSpreadsheet_();
    var submissionsSheet = getRequiredSheet_(ss, DB_CONFIG.SHEETS.SUBMISSIONS.name);
    var drawingsSheet = getRequiredSheet_(ss, DB_CONFIG.SHEETS.DRAWINGS.name);

    // Prevent duplicate completed submissions for the same visitor_id
    var existingRows = getSheetObjects_(submissionsSheet, DB_CONFIG.SHEETS.SUBMISSIONS.headers);
    for (var i = 0; i < existingRows.length; i++) {
      if (existingRows[i].visitor_id === visitorId &&
          existingRows[i].submission_status === "completed") {
        return {
          success: true,
          duplicate: true,
          submission_id: existingRows[i].submission_id,
          visitor_id: visitorId,
          visitor_name: existingRows[i].visitor_name,
          drawing_file_id: existingRows[i].drawing_file_id,
          drawing_url: existingRows[i].drawing_url,
          completed_at: existingRows[i].completed_at,
          submission_status: "completed"
        };
      }
    }

    // Confirm drawing record exists in Drawings sheet
    var drawingRows = getSheetObjects_(drawingsSheet, DB_CONFIG.SHEETS.DRAWINGS.headers);
    var verifiedDrawingUrl = "";
    for (var j = 0; j < drawingRows.length; j++) {
      if (drawingRows[j].visitor_id === visitorId &&
          drawingRows[j].drive_file_id === drawingFileId) {
        verifiedDrawingUrl = String(drawingRows[j].image_url || drawingUrl);
        break;
      }
    }
    if (!verifiedDrawingUrl) {
      return {
        success: false,
        error: "DRAWING_NOT_VERIFIED",
        message: "The specified drawing file ID was not found in the Drawings sheet for this visitor."
      };
    }

    var nowIso = new Date().toISOString();
    var submissionId = generateUniqueId("sub");
    var objectsJson = JSON.stringify(sanitizedObjects);

    submissionsSheet.appendRow([
      submissionId,
      visitorId,
      visitorName,
      objectsJson,
      drawingFileId,
      verifiedDrawingUrl,
      nowIso,
      "completed"
    ]);

    touchVisitor_(ss, visitorId, "completed", nowIso);

    return {
      success: true,
      duplicate: false,
      submission_id: submissionId,
      visitor_id: visitorId,
      visitor_name: visitorName,
      drawing_file_id: drawingFileId,
      drawing_url: verifiedDrawingUrl,
      completed_at: nowIso,
      submission_status: "completed"
    };
  } finally {
    lock.releaseLock();
  }
}

/**
 * Returns visitor info, selected objects, and drawings for a visitorId.
 */
function getVisitorData(visitorId) {
  var cleanId = sanitizeId_(visitorId);
  if (!cleanId) {
    return {
      success: false,
      error: "VALIDATION_ERROR",
      message: "visitorId is required."
    };
  }

  var ss = getConfiguredSpreadsheet_();
  var visitors = getSheetObjects_(
    getRequiredSheet_(ss, DB_CONFIG.SHEETS.VISITORS.name),
    DB_CONFIG.SHEETS.VISITORS.headers
  );
  var selections = getSheetObjects_(
    getRequiredSheet_(ss, DB_CONFIG.SHEETS.SELECTED_OBJECTS.name),
    DB_CONFIG.SHEETS.SELECTED_OBJECTS.headers
  );
  var drawings = getSheetObjects_(
    getRequiredSheet_(ss, DB_CONFIG.SHEETS.DRAWINGS.name),
    DB_CONFIG.SHEETS.DRAWINGS.headers
  );

  var visitor = null;
  for (var i = 0; i < visitors.length; i++) {
    if (visitors[i].visitor_id === cleanId) {
      visitor = visitors[i];
      break;
    }
  }

  if (!visitor) {
    return {
      success: false,
      error: "NOT_FOUND",
      message: "Visitor not found."
    };
  }

  var visitorSelections = selections.filter(function (row) {
    return row.visitor_id === cleanId;
  });
  var visitorDrawings = drawings.filter(function (row) {
    return row.visitor_id === cleanId;
  });

  return {
    success: true,
    visitor: visitor,
    selected_objects: visitorSelections,
    drawings: visitorDrawings
  };
}

/**
 * Returns the final submission record for a visitorId.
 */
function getSubmissionData(visitorId) {
  var cleanId = sanitizeId_(visitorId);
  if (!cleanId) {
    return {
      success: false,
      error: "VALIDATION_ERROR",
      message: "visitorId is required."
    };
  }

  var ss = getConfiguredSpreadsheet_();
  var submissions = getSheetObjects_(
    getRequiredSheet_(ss, DB_CONFIG.SHEETS.SUBMISSIONS.name),
    DB_CONFIG.SHEETS.SUBMISSIONS.headers
  );

  for (var i = submissions.length - 1; i >= 0; i--) {
    if (submissions[i].visitor_id === cleanId) {
      var record = submissions[i];
      var parsedObjects = [];
      try {
        parsedObjects = JSON.parse(record.selected_objects_json || "[]");
      } catch (e) {
        parsedObjects = [];
      }
      return {
        success: true,
        submission: {
          submission_id: record.submission_id,
          visitor_id: record.visitor_id,
          visitor_name: record.visitor_name,
          selected_objects: parsedObjects,
          drawing_file_id: record.drawing_file_id,
          drawing_url: record.drawing_url,
          completed_at: record.completed_at,
          submission_status: record.submission_status
        }
      };
    }
  }

  return {
    success: false,
    error: "NOT_FOUND",
    message: "No submission found for this visitor."
  };
}

/* ============================================================================
 * Internal Helpers
 * ============================================================================ */

function isDatabaseConfigured_() {
  var props = PropertiesService.getScriptProperties();
  return Boolean(
    props.getProperty(DB_CONFIG.PROP_SPREADSHEET_ID) &&
    props.getProperty(DB_CONFIG.PROP_FOLDER_ID)
  );
}

function getConfiguredSpreadsheet_() {
  var props = PropertiesService.getScriptProperties();
  var ssId = props.getProperty(DB_CONFIG.PROP_SPREADSHEET_ID);
  if (!ssId) {
    throw new Error("Database is not configured. Run setupDatabase() in Google Apps Script first.");
  }
  try {
    return SpreadsheetApp.openById(ssId);
  } catch (err) {
    throw new Error("Configured spreadsheet could not be opened. Re-run setupDatabase().");
  }
}

function getConfiguredDriveFolder_() {
  var props = PropertiesService.getScriptProperties();
  var folderId = props.getProperty(DB_CONFIG.PROP_FOLDER_ID);
  if (!folderId) {
    throw new Error("Drawings Drive folder is not configured. Run setupDatabase() first.");
  }
  try {
    var folder = DriveApp.getFolderById(folderId);
    if (folder.isTrashed()) {
      throw new Error("Configured Drive folder is in Trash.");
    }
    return folder;
  } catch (err) {
    throw new Error("Configured Drive folder could not be accessed. Re-run setupDatabase().");
  }
}

function getRequiredSheet_(spreadsheet, sheetName) {
  var sheet = spreadsheet.getSheetByName(sheetName);
  if (!sheet) {
    throw new Error("Missing sheet '" + sheetName + "'. Run setupDatabase() to repair.");
  }
  return sheet;
}

function findRowIndexByColumn_(sheet, colIndex, targetValue) {
  var lastRow = sheet.getLastRow();
  if (lastRow <= 1) return -1;
  var values = sheet.getRange(2, colIndex, lastRow - 1, 1).getValues();
  for (var i = 0; i < values.length; i++) {
    if (String(values[i][0]) === String(targetValue)) {
      return i + 2;
    }
  }
  return -1;
}

function deleteRowsByColumnValue_(sheet, colIndex, targetValue) {
  var lastRow = sheet.getLastRow();
  if (lastRow <= 1) return;
  var values = sheet.getRange(2, colIndex, lastRow - 1, 1).getValues();
  for (var i = values.length - 1; i >= 0; i--) {
    if (String(values[i][0]) === String(targetValue)) {
      sheet.deleteRow(i + 2);
    }
  }
}

function isVisitorCompleted_(spreadsheet, visitorId) {
  var visitorsSheet = spreadsheet.getSheetByName(DB_CONFIG.SHEETS.VISITORS.name);
  if (visitorsSheet) {
    var rowIndex = findRowIndexByColumn_(visitorsSheet, 1, visitorId);
    if (rowIndex > 1) {
      var st = String(visitorsSheet.getRange(rowIndex, 5).getValue() || "").trim().toLowerCase();
      if (st === "completed") return true;
    }
  }
  var submissionsSheet = spreadsheet.getSheetByName(DB_CONFIG.SHEETS.SUBMISSIONS.name);
  if (submissionsSheet) {
    var subRows = getSheetObjects_(submissionsSheet, DB_CONFIG.SHEETS.SUBMISSIONS.headers);
    for (var i = 0; i < subRows.length; i++) {
      if (subRows[i].visitor_id === visitorId &&
          String(subRows[i].submission_status || "").toLowerCase() === "completed") {
        return true;
      }
    }
  }
  return false;
}

function touchVisitor_(spreadsheet, visitorId, status, nowIso) {
  var visitorsSheet = spreadsheet.getSheetByName(DB_CONFIG.SHEETS.VISITORS.name);
  if (!visitorsSheet) return;
  var rowIndex = findRowIndexByColumn_(visitorsSheet, 1, visitorId);
  if (rowIndex > 1) {
    visitorsSheet.getRange(rowIndex, 4, 1, 2).setValues([[nowIso, status]]);
  }
}

function getSheetObjects_(sheet, headers) {
  var lastRow = sheet.getLastRow();
  if (lastRow <= 1) return [];
  var values = sheet.getRange(2, 1, lastRow - 1, headers.length).getValues();
  var out = [];
  for (var r = 0; r < values.length; r++) {
    var obj = {};
    for (var c = 0; c < headers.length; c++) {
      obj[headers[c]] = values[r][c];
    }
    out.push(obj);
  }
  return out;
}

function sanitizeText_(val, maxLen) {
  if (val === null || val === undefined) return "";
  var cleaned = String(val).replace(/[\u0000-\u001F\u007F]/g, " ").trim();
  if (maxLen && cleaned.length > maxLen) {
    cleaned = cleaned.slice(0, maxLen);
  }
  return cleaned;
}

/**
 * Sanitizes text intended for a Google Sheets cell to prevent formula injection
 * when visitor-supplied values start with =, +, -, or @.
 */
function sanitizeSheetCell_(val, maxLen) {
  var cleaned = sanitizeText_(val, maxLen);
  if (!cleaned) return "";
  if (/^[=+\-@]/.test(cleaned)) {
    cleaned = "'" + cleaned;
    if (maxLen && cleaned.length > maxLen) {
      cleaned = cleaned.slice(0, maxLen);
    }
  }
  return cleaned;
}

function isValidDriveViewUrl_(url) {
  return /^https:\/\/drive\.google\.com\/file\/d\/[A-Za-z0-9_-]{5,120}\/view$/i.test(String(url || "").trim());
}

function sanitizeId_(val) {
  if (val === null || val === undefined) return "";
  var cleaned = String(val).trim();
  if (!/^[A-Za-z0-9_-]{1,80}$/.test(cleaned)) {
    return "";
  }
  return cleaned;
}

function sanitizeFileName_(val) {
  if (val === null || val === undefined) return "";
  return String(val)
    .trim()
    .replace(/[^A-Za-z0-9._-]/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 100);
}

function isValidPngSignature_(bytes) {
  if (!bytes || bytes.length < 8) return false;
  var sig = [-119, 80, 78, 71, 13, 10, 26, 10]; // 0x89 0x50 0x4E 0x47 0x0D 0x0A 0x1A 0x0A
  for (var i = 0; i < 8; i++) {
    if (bytes[i] !== sig[i]) return false;
  }
  return true;
}

function jsonResponse_(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
