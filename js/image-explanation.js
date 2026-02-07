const ieUploadBox = document.getElementById("ie-upload-box");
const ieFileInput = document.getElementById("ie-file-input");
const ieImagePreview = document.getElementById("ie-image-preview");
const ieStartBtn = document.getElementById("ie-start-btn");
const ieResultText = document.getElementById("ie-result");
const ieImgExplain = document.getElementById("ie-img-explain");
const ieQuestionBox = document.getElementById("ie-question-box");
const uploadBox = document.getElementById("ie-upload-box");

// 读取用户 ID
const userId = localStorage.getItem("userId") || "unknown";
let startTime = null;


let currentIndex = 1;
const answerLog = [];


let ieUploadedDataURL = null;

function ieHandleImageSelected(src, index) {
  ieUploadedDataURL = src;
  currentIndex = index;

  // 预览图
  ieImagePreview.innerHTML = `<img src="${src}">`;

  // 隐藏提示与上传框（保持 with 的体验：选完图就不显示“+”提示）
  const tip = document.querySelector(".ie-upload-tip");
  if (tip) tip.style.display = "none";
  const box = document.getElementById("ie-upload-box");
  if (box) box.style.display = "none";

  // 重置判定/问答/解释状态（吸取 text 经验：每轮必须 reset）
  ieResultText.style.display = "none";
  ieQuestionBox.style.display = "none";
  document.getElementById("ie-next-button").style.display = "none";
  const choice = document.querySelector(".ie-choice-buttons");
  if (choice) choice.style.display = "block";

  ieImgExplain.innerHTML = `<div class="ie-placeholder-text">上传并判定后将展示模型的图像解释</div>`;

  // ✅ 每次“绑定图片”就重置计时起点（避免 NaN）
  startTime = Date.now();
}


uploadBox.onclick = () => {
  openImageSelector();
};


ieFileInput.onchange = (event) => {
  const file = event.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = e => {
    // 本地上传也统一走绑定入口
    ieHandleImageSelected(e.target.result, currentIndex);
  };  

  reader.readAsDataURL(file);
};

ieStartBtn.onclick = async () => {
  if (!ieUploadedDataURL) return;

  // ✅ reset 问答栏内部状态
  const choice = document.querySelector(".ie-choice-buttons");
  if (choice) choice.style.display = "block";
  document.getElementById("ie-next-button").style.display = "none";

  const currentImage = `${currentIndex}.png`;
  const resultJSON = await fetch("./image-explanation-set/result.json").then(res => res.json());
  const result = resultJSON[currentImage];

  if (!result) {
    alert("没有找到解释！");
    return;
  }

  ieResultText.textContent = `判定结果：${result.label}（置信度 ${result.confidence}）`;
  ieResultText.style.display = "block";

  ieImgExplain.innerHTML = `
  <img src="./image-explanation-set/${result.explanation_image_url}" />
  <div class="ie-heatmap-inline-legend">
    <p><strong>颜色含义：</strong>红 / 橙色表示模型关注度较高的区域；黄色 / 绿色表示中等关注区域。</p>
    <p>蓝色表示模型关注度较低、对当前判定影响较小的区域。</p>
  </div>
`;
  ieQuestionBox.style.display = "block";
};


function ieChooseAnswer(answer) {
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
    type: "image",
    duration: duration, // 单位：毫秒
    timestamp: new Date().toISOString()
  });
  localStorage.setItem("answerLogs", JSON.stringify(allLogs));


  // ✅ 隐藏选项，不隐藏整个问答卡片
  const choice = document.querySelector(".ie-choice-buttons");
  if (choice) choice.style.display = "none";

  // ✅ 显示“下一张图片”按钮（它在问答卡片内部）
  document.getElementById("ie-next-button").style.display = "block";

}



function ieLoadNextImage() {
  document.getElementById("ie-question-box").style.display = "none";
  document.getElementById("ie-next-button").style.display = "none";
  document.getElementById("ie-result").style.display = "none";
  document.getElementById("ie-img-explain").innerHTML = "";
  document.getElementById("ie-image-preview").innerHTML = "";

  startTime = Date.now();

  currentIndex++;
  if (currentIndex <= 10) {
    const nextSrc = `./image-explanation-set/${currentIndex}.png`;
  ieHandleImageSelected(nextSrc, currentIndex);
} else {
  alert("判定完成！");
  console.log("用户记录：", answerLog);
}

}


// 打开图片选择弹窗
function openImageSelector() {
  const listContainer = document.getElementById("ie-image-list");
  listContainer.innerHTML = "";

  for (let i = 1; i <= 10; i++) {
    const img = document.createElement("img");
    img.src = `./image-explanation-set/${i}.png`;  // 修改为你的固定图片路径
    img.alt = `${i}.png`;
    img.onclick = () => {
      const src = `./image-explanation-set/${i}.png`;
      ieHandleImageSelected(src, i);
      document.getElementById("ie-image-selector").style.display = "none";
    };
    
    listContainer.appendChild(img);
  }

  document.getElementById("ie-image-selector").style.display = "flex";
}

// 关闭弹窗
function closeIeImageSelector() {
  document.getElementById("ie-image-selector").style.display = "none";
}

// 显示图片到预览框
function displayImagePreview(src) {
  document.getElementById("ie-image-preview").innerHTML = `<img src="${src}" alt="预览图片">`;
}

