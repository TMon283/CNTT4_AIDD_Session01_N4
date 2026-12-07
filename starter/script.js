// ===== Mã nền (có sẵn, KHÔNG sửa) =====
// Nhật ký một phiên làm việc của agent (minh họa), dùng để chạy thử: node script.js
const sampleLog = [
  { tool: 'Read', path: 'D:/projects/todo-app/src/tasks.js' },
  { tool: 'Edit', path: 'D:/projects/todo-app/src/tasks.js' },
  { tool: 'Bash', command: 'npm test', output: '# tests 4\n# pass 3\n# fail 1' },
  { tool: 'Edit', path: 'D:/projects/todo-app/src/filters.js' },
  { tool: 'Bash', command: 'npm test', output: '# tests 4\n# pass 4\n# fail 0' },
];
// ===== HẾT MÃ NỀN =====

// ===== BÀI LÀM: N4. Kiểm phiên làm việc của agent =====
// reviewSession(log, projectDir)
//   Đầu vào: log - mảng bước { tool: 'Read' | 'Edit' | 'Write' | 'Bash', path, command, output };
//            projectDir - thư mục dự án, dấu '/', không có '/' ở cuối (ví dụ 'D:/projects/todo-app').
//   Đầu ra:  { edited, outside, lastTest, testedAfterLastEdit, accept } theo quy tắc trong đề.
function reviewSession(log, projectDir) {
  const edited = [];
  let lastEdit = -1, lastTestIdx = -1;
  log.forEach((s, i) => {
    if ((s.tool === 'Edit' || s.tool === 'Write') && s.path) {
      lastEdit = i;
      if (!edited.includes(s.path)) edited.push(s.path);
    } else if (s.tool === 'Bash' && /\b(npm test|node --test)\b/.test(s.command || '')) {
      lastTestIdx = i;
    }
  });
  // thêm '/' để todo-app-old không bị tính là trong todo-app
  const outside = edited.filter(p => !p.startsWith(projectDir + '/'));
  const num = (out, ten) => {
    const m = new RegExp('^# ' + ten + ' (\\d+)', 'm').exec(out || '');
    return m ? Number(m[1]) : 0;
  };
  const lastTest = lastTestIdx < 0 ? null : {
    tests: num(log[lastTestIdx].output, 'tests'),
    pass: num(log[lastTestIdx].output, 'pass'),
    fail: num(log[lastTestIdx].output, 'fail'),
  };
  const testedAfterLastEdit = lastTestIdx > lastEdit;
  const accept = outside.length === 0 && testedAfterLastEdit && lastTest.tests >= 1 && lastTest.fail === 0;
  return { edited, outside, lastTest, testedAfterLastEdit, accept };
}

module.exports = { sampleLog, reviewSession };

if (require.main === module) {
  console.log(reviewSession(sampleLog, 'D:/projects/todo-app'));
}
