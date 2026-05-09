/**
 * HARRY IELTS NAVIGATOR - GOOGLE APPS SCRIPT
 * Copy toàn bộ code này vào file Code.gs trên Google Apps Script.
 * Sau đó nhớ Deploy > New Deployment.
 */

function doPost(e) {
  // 1. TẠO KHÓA (LOCK): Giúp xử lý lần lượt từng yêu cầu
  var lock = LockService.getScriptLock();
  
  try {
    // Đợi tối đa 30 giây để lấy quyền ghi.
    lock.waitLock(30000); 
  } catch (e) {
    return ContentService.createTextOutput(JSON.stringify({ 
      "result": "error", 
      "message": "Server is busy, please try again." 
    })).setMimeType(ContentService.MimeType.JSON);
  }

  try {
    // === LOGGING: BẮT ĐẦU ===
    console.log("🔔 [Start] Received POST request");
    
    // Kiểm tra dữ liệu
    if (!e || !e.postData || !e.postData.contents) {
      console.error("❌ Error: No postData received");
      return ContentService.createTextOutput(JSON.stringify({ "result": "error", "message": "No data received" })).setMimeType(ContentService.MimeType.JSON);
    }

    var contents = e.postData.contents;
    console.log("📄 Raw Contents: " + contents);

    var postData;
    try {
      postData = JSON.parse(contents);
    } catch (err) {
      console.error("❌ JSON Parse Error: " + err.toString());
      // Nếu không parse được JSON, thử xử lý như form-data hoặc text thông thường nếu cần,
      // nhưng ở đây ta báo lỗi luôn để Frontend biết.
      return ContentService.createTextOutput(JSON.stringify({ "result": "error", "message": "Invalid JSON format" })).setMimeType(ContentService.MimeType.JSON);
    }

    console.log("ℹ️ Request Source: " + postData.source);
    
    var spreadsheet = SpreadsheetApp.getActiveSpreadsheet();

    // === 2. PHÂN LUỒNG XỬ LÝ ===

    // --- TRƯỜNG HỢP 1: LISTENING ---
    if (postData.source === 'listening') {
      console.log("🎧 Processing: LISTENING");
      handleListening(spreadsheet, postData);
    } 
    
    // --- TRƯỜNG HỢP 2: WRITING TASK 2 (Ưu tiên) ---
    else if (postData.source === 'writing_task_2') {
      console.log("📝 Processing: WRITING TASK 2");
      // Gọi hàm xử lý riêng cho Task 2
      // Lưu ý: Frontend gửi chuỗi data nối bởi '|||' trong field 'data'
      handleWritingTask2(spreadsheet, postData.data);
    } 
    
    // --- TRƯỜNG HỢP 3: WRITING TASK 1 (Default Writing) ---
    // Kiểm tra: source là writing_task_1 HOẶC có field 'details' (để tương thích ngược)
    else if (postData.source === 'writing_task_1' || (postData.details && typeof postData.details === 'string')) {
      console.log("📊 Processing: WRITING TASK 1");
      handleWritingTask1(spreadsheet, postData.details);
    } 
    
    // --- TRƯỜNG HỢP 4: READING (Mặc định) ---
    else {
      console.log("📖 Processing: READING (Default/Fallback)");
      handleReading(spreadsheet, postData);
    }

    console.log("✅ [End] Processing successful");
    return ContentService.createTextOutput(JSON.stringify({ "result": "success" }))
      .setMimeType(ContentService.MimeType.JSON);

  } catch (error) {
    console.error("❌ GLOBAL ERROR: " + error.toString());
    return ContentService.createTextOutput(JSON.stringify({ 
      "result": "error", 
      "message": error.toString() 
    })).setMimeType(ContentService.MimeType.JSON);

  } finally {
    // 3. GIẢI PHÓNG KHÓA
    lock.releaseLock();
  }
}

// === CÁC HÀM XỬ LÝ CHI TIẾT ===

function handleWritingTask2(spreadsheet, dataString) {
  var sheetName = "Writing task 2";
  var sheet = spreadsheet.getSheetByName(sheetName);

  // Tạo sheet nếu chưa có
  if (!sheet) {
    console.log("⚠️ Sheet '" + sheetName + "' not found. Creating new one.");
    sheet = spreadsheet.insertSheet(sheetName);
    var headers = [
      "Submission ID", "Timestamp", "Họ và Tên", "Lớp", "Assignment ID (HIN)", 
      "Đề bài", "Thời gian làm bài (giây)", "Số từ", "Band Tổng", "Band TR", 
      "Band CC", "Band LR", "Band GRA", "Tổng số lỗi", "Số lỗi Ngữ pháp", 
      "Số lỗi Từ vựng", "Số lỗi Khác", "Feedback TR", "Feedback CC", 
      "Feedback LR", "Feedback GRA", "Chi tiết lỗi (Dạng chuỗi)", "Bài luận của học sinh"
    ];
    sheet.appendRow(headers);
    sheet.getRange(1, 1, 1, headers.length).setFontWeight("bold");
    sheet.setFrozenRows(1);
  }
  
  if (dataString && typeof dataString === 'string') {
    // Tách chuỗi data thành mảng
    var dataArray = dataString.split('|||');
    console.log("💾 Appending row to Task 2 sheet. Columns count: " + dataArray.length);
    sheet.appendRow(dataArray);
  } else {
    console.error("❌ Task 2 data is empty or invalid format! Received: " + JSON.stringify(dataString));
  }
}

function handleWritingTask1(spreadsheet, detailsString) {
  var sheetName = "Writing task 1";
  var sheet = spreadsheet.getSheetByName(sheetName);
  
  if (!sheet) {
    sheet = spreadsheet.insertSheet(sheetName);
    var headers = [
        "Timestamp", "StudentName", "StudentClass", "AssignmentId", "TaskQuestion",
        "TaskImageUrl", "SubmissionStatus", "IsPass", "DurationSeconds", "WordCount",
        "OverallBand", "TaskAchievementBand", "CoherenceCohesionBand", "LexicalResourceBand",
        "GrammarBand", "TargetBand", "TotalErrorCount", "GrammarErrorCount", "VocabErrorCount",
        "SpellingErrorCount", "PunctuationErrorCount", "TargetGrammarErrors", "TargetVocabErrors",
        "StudentEssayText", "RewrittenEssayText", "ErrorDetailsJson", "ComparisonTableJson",
        "FailureReason"
    ]; 
    sheet.appendRow(headers);
    sheet.getRange(1, 1, 1, headers.length).setFontWeight("bold");
    sheet.setFrozenRows(1);
  }
  
  if (detailsString && typeof detailsString === 'string') {
    var data = detailsString.split('|||');
    // Task 1 logic cũ: thêm Timestamp hiện tại vào cột đầu tiên
    var rowData = [new Date()].concat(data);
    sheet.appendRow(rowData);
  } else {
    console.error("❌ Task 1 details invalid.");
  }
}

function handleListening(spreadsheet, postData) {
  var sheetName = "Listening";
  var sheet = spreadsheet.getSheetByName(sheetName);

  if (!sheet) {
    sheet = spreadsheet.insertSheet(sheetName);
    var headers = [
      "Timestamp", "Student Name", "Class", "Student ID", 
      "Lesson Title", "Final Score (%)", "Details (JSON)"
    ];
    sheet.appendRow(headers);
    sheet.getRange(1, 1, 1, headers.length).setFontWeight("bold");
    sheet.setFrozenRows(1);
  }

  sheet.appendRow([
    postData.timestamp || new Date(),
    postData.studentName,
    postData.studentClass,
    postData.studentId,
    postData.lessonTitle,
    postData.finalScore,
    typeof postData.details === 'object' ? JSON.stringify(postData.details) : postData.details
  ]);
}

function handleReading(spreadsheet, postData) {
  var sheetName = "Reading";
  var sheet = spreadsheet.getSheetByName(sheetName);
  
  if (!sheet) {
    sheet = spreadsheet.insertSheet(sheetName);
    var headers = [
      "Timestamp", "Student Name", "Class", "Assignment Title", "Duration (s)", 
      "Cheat Count", "MCQ Score", "MCQ Total", "Fill Blank Score", 
      "Fill Blank Total", "Translate Sentences Avg Score", 
      "Translate Questions Avg Score", "User Flashcards (JSON)", "Common Mistakes (JSON)"
    ];
    sheet.appendRow(headers);
    sheet.getRange(1, 1, 1, headers.length).setFontWeight("bold");
    sheet.setFrozenRows(1);
  }

  var userFlashcardsStr = postData.userFlashcards;
  if (typeof userFlashcardsStr !== 'string') {
      userFlashcardsStr = JSON.stringify(userFlashcardsStr || []);
  }

  var commonMistakesStr = postData.commonMistakes;
  if (typeof commonMistakesStr !== 'string') {
      commonMistakesStr = JSON.stringify(commonMistakesStr || []);
  }
  
  sheet.appendRow([
    postData.timestamp || new Date().toISOString(),
    postData.studentName || 'N/A',
    postData.className || 'N/A',
    postData.assignmentTitle || 'N/A',
    postData.durationSeconds || 0,
    postData.cheatCount || 0,
    postData.mcqScore || 0,
    postData.mcqTotal || 0,
    postData.fillBlankScore || 0,
    postData.fillBlankTotal || 0,
    postData.translateSentencesAvgScore || 0,
    postData.translateQuestionsAvgScore || 0,
    userFlashcardsStr,
    commonMistakesStr
  ]);
}