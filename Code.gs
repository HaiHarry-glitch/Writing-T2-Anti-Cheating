const SPREADSHEET_ID = SpreadsheetApp.getActiveSpreadsheet().getId();
const STUDENT_SHEET_NAME = "Students";
const SUBMISSION_SHEET_NAME = "Submissions";
const QUESTION_BANK_SHEET_NAME = "QuestionBank";

/**
 * Giáo viên chạy hàm này MỘT LẦU ĐẦU TIÊN để khởi tạo các Sheet cần thiết.
 */
function setup() {
  const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  
  // 1. Tạo Sheet danh sách học sinh
  let studentSheet = ss.getSheetByName(STUDENT_SHEET_NAME);
  if (!studentSheet) {
    studentSheet = ss.insertSheet(STUDENT_SHEET_NAME);
    studentSheet.appendRow(["Email", "Họ và Tên", "Lớp", "Ghi chú"]);
    studentSheet.getRange("A1:D1").setFontWeight("bold").setBackground("#d9ead3");
    
    // Thêm dữ liệu mẫu
    studentSheet.appendRow(["nguyenvana@gmail.com", "Nguyễn Văn A", "IELTS Lớp 1", "Học sinh mẫu"]);
  }

  // 2. Tạo Sheet nhận bài luận
  let submissionSheet = ss.getSheetByName(SUBMISSION_SHEET_NAME);
  if (!submissionSheet) {
    submissionSheet = ss.insertSheet(SUBMISSION_SHEET_NAME);
    submissionSheet.appendRow([
      "Submission ID",
      "Timestamp",
      "Họ Tên",
      "Lớp",
      "API Key",
      "Mã Bài Tập",
      "Đề Bài",
      "Thời gian (s)",
      "Số từ",
      "Overall Band",
      "Task Response",
      "Coherence",
      "Lexical Resource",
      "Grammatical Range",
      "Lỗi Grammar",
      "Lỗi Vocab",
      "Lỗi Khác",
      "Bài viết",
      "Trạng thái chấm"
    ]);
    submissionSheet.getRange("A1:S1").setFontWeight("bold").setBackground("#cfe2f3");
  }

  // 3. Tạo Sheet QuestionBank
  let questionSheet = ss.getSheetByName(QUESTION_BANK_SHEET_NAME);
  if (!questionSheet) {
    questionSheet = ss.insertSheet(QUESTION_BANK_SHEET_NAME);
    questionSheet.appendRow(["Chủ đề", "Loại (Task 1 / Task 2)", "Đề Bài", "Link Ảnh (cho Task 1)"]);
    questionSheet.getRange("A1:D1").setFontWeight("bold").setBackground("#fff2cc");
    
    // Thêm dữ liệu mẫu
    questionSheet.appendRow(["Giáo dục", "Task 2", "Some people think that universities should provide graduates with the knowledge and skills needed in the workplace. Others think that the true function of a university should be to give access to knowledge for its own sake. Discuss both views and give your own opinion.", ""]);
    questionSheet.appendRow(["Biểu đồ đường", "Task 1", "The graph below shows the number of tourists visiting a particular Caribbean island between 2010 and 2017.", "https://example.com/chart.png"]);
  }
}

/**
 * Xử lý các GET request từ Web App (Tra cứu thông tin học sinh qua Email).
 */
function doGet(e) {
  const action = e.parameter.action;
  
  if (action === 'getQuestions') {
    const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
    const sheet = ss.getSheetByName(QUESTION_BANK_SHEET_NAME);
    
    if (!sheet) {
      return createJsonResponse({ error: "Question bank sheet not found. Vui lòng chạy hàm setup()." }, 404);
    }
    
    const data = sheet.getDataRange().getValues();
    const questions = [];
    
    // Bỏ qua dòng tiêu đề
    for (let i = 1; i < data.length; i++) {
        const row = data[i];
        if (row[2]) {
            questions.push({
                topic: row[0] ? String(row[0]).trim() : 'Khác',
                type: row[1] ? String(row[1]).trim() : 'Task 2',
                content: String(row[2]).trim(),
                imageUrl: row[3] ? String(row[3]).trim() : null
            });
        }
    }
    
    return createJsonResponse({ questions });
  }

  if (action === 'lookupEmail') {
    const email = e.parameter.email;
    if (!email) {
      return createJsonResponse({ error: "Missing email parameter" }, 400);
    }
    
    const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
    const sheet = ss.getSheetByName(STUDENT_SHEET_NAME);
    
    if (!sheet) {
      return createJsonResponse({ error: "Student sheet not found. Vui lòng chạy hàm setup()." }, 404);
    }
    
    const data = sheet.getDataRange().getValues();
    // Bỏ qua dòng tiêu đề
    for (let i = 1; i < data.length; i++) {
        const row = data[i];
        // So sánh email (không phân biệt chữ hoa chữ thường)
        if (row[0] && row[0].toString().trim().toLowerCase() === email.trim().toLowerCase()) {
            return createJsonResponse({
              email: row[0],
              name: row[1],
              class: row[2]
            });
        }
    }
    
    // Nếu không tìm thấy
    return createJsonResponse({ error: "Student not found" }, 404);
  }

  return createJsonResponse({ error: "Unknown action" }, 400);
}

/**
 * Xử lý POST request từ ứng dụng (Nộp kết quả bài làm/Chấm điểm).
 */
function doPost(e) {
  try {
    const rawData = e.postData.contents;
    const payload = JSON.parse(rawData);
    
    const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
    const sheet = ss.getSheetByName(SUBMISSION_SHEET_NAME);
    
    if (!sheet) {
      return createJsonResponse({ error: "Submission sheet not found" }, 500);
    }

    if (payload.source === 'writing_task_2_json') {
      const data = payload.data;
      
      sheet.appendRow([
        data.submissionId,
        data.timestamp,
        data.studentDetails.name,
        data.studentDetails.className,
        data.studentDetails.apiKey,
        data.taskDetails.assignmentId,
        data.taskDetails.question,
        data.taskDetails.durationSeconds,
        data.taskDetails.wordCount,
        data.scores.overallBand,
        data.scores.taskResponse,
        data.scores.coherenceAndCohesion,
        data.scores.lexicalResource,
        data.scores.grammaticalRangeAndAccuracy,
        data.errorSummary.grammarErrors,
        data.errorSummary.vocabErrors,
        data.errorSummary.otherErrors,
        data.essayText,
        "Chấm điểm AI Thành công"
      ]);
    } else if (payload.source === 'writing_task_2') {
      // Xử lý nộp kết quả thất bại (khi AI lỗi, nộp bài chay)
      const dataStr = payload.data;
      const parts = dataStr.split('|||');
      
      // Khớp theo các cột phía trên
      sheet.appendRow([
        parts[0], // submissionId
        parts[1], // timestamp
        parts[2], // name
        parts[3], // class
        "N/A",    // api key
        parts[4], // assignmentId
        parts[5], // question
        parts[6], // duration
        parts[7], // words
        "N/A",    // overall band
        "N/A", "N/A", "N/A", "N/A", // subscores
        "N/A", "N/A", "N/A",        // error summary
        parts[20], // essayText
        parts[15]  // errorMessage (Lỗi chấm điểm / CHẤM TAY)
      ]);
    }
    
    return createJsonResponse({ success: true, message: "Record saved successfully" });
    
  } catch (err) {
    return createJsonResponse({ error: err.toString() }, 500);
  }
}

/**
 * Trả về JSON cho fetch() API.
 */
function createJsonResponse(data, statusCode = 200) {
  const output = ContentService.createTextOutput(JSON.stringify(data));
  output.setMimeType(ContentService.MimeType.JSON);
  return output;
}