/* ========== DOM 获取 ========== */
const uploadBox = document.getElementById("ne-upload-box");
const fileInput = document.getElementById("ne-file-input");
const imagePreview = document.getElementById("ne-image-preview");
const startBtn = document.getElementById("ne-start-btn");

const resultText = document.getElementById("ne-result-text");
const questionBox = document.getElementById("ne-question-box");
const userId = localStorage.getItem("userId") || "unknown";
let uploadedDataURL = null;

/* ========== 触发上传 ========== */
uploadBox.onclick = () => {
  fileInput.click();
};

/* ========== 图片预览 ========== */
fileInput.onchange = (event) => {
  const file = event.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = (e) => {
    uploadedDataURL = e.target.result;
    imagePreview.innerHTML = `<img src="${uploadedDataURL}">`;

    // 重置状态
    resultText.style.display = "none";
    questionBox.style.display = "none";
  };
  reader.readAsDataURL(file);
};

/* ========== 点击开始判定 ========== */
startBtn.onclick = () => {
  if (!uploadedDataURL) return;

  // 示例判定结果（后续可替换为接口返回）
  const dummyLabel = "AI生成";
  const dummyConf = "92.3%";

  resultText.textContent = `判定结果：${dummyLabel}（置信度 ${dummyConf}）`;
  resultText.style.display = "block";

  questionBox.style.display = "block";
};

/* ========== 问答栏选择 ========== */
function neChooseAnswer(answer) {
  const currentImage = `${currentIndex}.png`;

  const answerLog = {
    image: currentImage,
    answer: answer,
    type: "no",
    timestamp: new Date().toISOString()
  };

  
  const allLogs = JSON.parse(localStorage.getItem("answerLogs")) || {};
  if (!allLogs[userId]) allLogs[userId] = [];
  allLogs[userId].push(answerLog);
  localStorage.setItem("answerLogs", JSON.stringify(allLogs));

  questionBox.style.display = "none";
  document.getElementById("ne-next-button").style.display = "block";
}


function neLoadNextImage() {
  document.getElementById("ne-question-box").style.display = "none";
  document.getElementById("ne-next-button").style.display = "none";
  document.getElementById("ne-result").style.display = "none";
  document.getElementById("ne-text-explanation").textContent = "";
  document.getElementById("ne-image-preview").innerHTML = "";

  currentIndex++;
  if (currentIndex <= 10) {
    loadImage(currentIndex);
  } else {
    alert("判定完成！");
    console.log("用户记录：", answerLog);
  }
}

