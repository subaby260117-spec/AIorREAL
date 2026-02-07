/* ========== Upload & Preview ========== */
const uploadBox = document.getElementById("te-upload-box");
const fileInput = document.getElementById("te-file-input");
const imagePreview = document.getElementById("te-image-preview");
const startBtn = document.getElementById("te-start-btn");
const resultText = document.getElementById("te-result");
const explanationBox = document.getElementById("te-text-explanation");
const questionBox = document.getElementById("te-question-box");
const userId = localStorage.getItem("userId") || "unknown";
let startTime = null;

let currentIndex = 1;
const answerLog = [];



let uploadedDataURL = null;

function handleImageSelected(src, index) {
  uploadedDataURL = src;
  currentIndex = index;

  // 预览
  imagePreview.innerHTML = `<img src="${src}">`;

  // 隐藏提示与上传框（对齐 with 的体验）
  const tip = document.querySelector(".te-upload-tip");
  if (tip) tip.style.display = "none";
  const box = document.getElementById("te-upload-box");
  if (box) box.style.display = "none";

  // 显示开始按钮
  startBtn.style.display = "block";

  // ✅ 关键：每次显示新图就重置计时（解决首次 NaN）
  startTime = Date.now();
}



uploadBox.onclick = () => {
  openImageSelector();
};


fileInput.onchange = (event) => {
  const file = event.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = function (e) {
    handleImageSelected(e.target.result, currentIndex);
  };
  
  reader.readAsDataURL(file);
};

/* ========== 判定按钮逻辑 ========== */
startBtn.onclick = async () => {
  if (!uploadedDataURL) return;

  // ====== 【新增】重置问答栏内部状态（关键） ======
  const optionsBox = document.querySelector(".te-options");
  if (optionsBox) optionsBox.style.display = "flex";

  const nextBtn = document.getElementById("te-next-button");
  if (nextBtn) nextBtn.style.display = "none";
  // ===============================================

  const currentImage = `${currentIndex}.png`;
  const resultJSON = await fetch("./text-explanation-set/result.json").then(res => res.json());
  const result = resultJSON[currentImage];

  if (!result) {
    alert("该图片没有解释数据！");
    return;
  }

  resultText.textContent = `判定结果：${result.label}（置信度 ${result.confidence}）`;
  resultText.style.display = "block";

  explanationBox.textContent = result.explanation_text || "暂无文字解释。";

  questionBox.style.display = "block";
};


/* ========== 问答按钮事件 ========== */
function teChooseAnswer(answer) {
  answerLog.push({
    image: `${currentIndex}.png`,
    answer: answer
  });

  // 保存到 localStorage（以用户ID为键）
  
  const allLogs = JSON.parse(localStorage.getItem("answerLogs")) || {};
  if (!allLogs[userId]) allLogs[userId] = [];
  const duration = Date.now() - startTime;
  allLogs[userId].push({
    image: `${currentIndex}.png`,
    answer: answer,
    type: "text",
    duration: duration, // 单位：毫秒
    timestamp: new Date().toISOString()
  });
  localStorage.setItem("answerLogs", JSON.stringify(allLogs));

  document.querySelector(".te-options").style.display = "none";
  document.getElementById("te-next-button").style.display = "block";
  console.log("✅ teChooseAnswer 执行，准备显示下一张按钮");

}



function teLoadNextImage() {
  document.getElementById("te-question-box").style.display = "none";
  document.getElementById("te-next-button").style.display = "none";
  document.getElementById("te-result").style.display = "none";
  document.getElementById("te-text-explanation").textContent = "";
  document.getElementById("te-image-preview").innerHTML = "";
  //startTime = Date.now();
  currentIndex++;
  if (currentIndex <= 10) {
    const nextSrc = `./text-explanation-set/${currentIndex}.png`;
    handleImageSelected(nextSrc, currentIndex);
  } else {
    alert("判定完成！");
    console.log("用户记录：", answerLog);
  }
}

// 模拟图片选择器的打开
function openImageSelector() {
  const selector = document.getElementById("te-image-selector");
  const imageList = document.getElementById("te-image-list");
  imageList.innerHTML = "";

  // 生成 1.png 到 10.png 的选择图
  for (let i = 1; i <= 10; i++) {
    const img = document.createElement("img");
    img.src = `./text-explanation-set/${i}.png`;
    img.alt = `${i}`;
    img.onclick = () => selectImage(i);
    imageList.appendChild(img);
  }

  selector.style.display = "flex";
}

function closeImageSelector() {
  document.getElementById("te-image-selector").style.display = "none";
}

// 模拟用户上传了一张图片（编号）
function selectImage(index) {
  const src = `./text-explanation-set/${index}.png`;
  handleImageSelected(src, index);
  closeImageSelector();
  
}
