let uploadedDataURL = null;
let currentIndex = null;
let imagePreview = null;
// ✅ 下一张图片逻辑
function weLoadNextImage() {
  const maxCount = 10;
  document.getElementById("we-question-box").style.display = "none";
  const nextBtn = document.getElementById("we-next-button");
  if (nextBtn) nextBtn.style.display = "none";
  document.getElementById("we-result").style.display = "none";
  document.getElementById("we-text-explain").innerHTML = "";
  document.getElementById("we-img-explain").innerHTML = "";
  document.getElementById("we-image-preview").innerHTML = "";

  startTime = Date.now();
  currentIndex++;

  if (currentIndex <= maxCount) {
    const nextSrc = `./with-explanation-set/${currentIndex}.png`;
    handleImageSelected(nextSrc, currentIndex);
  } else {
    alert("判定完成！");
    console.log("✅ 所有答题记录：", answerLog);
  }
}

 // ===== 统一处理图片 =====
 function handleImageSelected(src, index) {
  uploadedDataURL = src;
  currentIndex = index;

  console.log("✅ 已选择图片", currentIndex);

  if (!imagePreview) return;

  imagePreview.innerHTML =
    `<img src="${src}" style="max-width:100%; border-radius:12px;">`;

  const uploadTip = document.querySelector(".we-upload-tip");
  if (uploadTip) uploadTip.style.display = "none";

  document.getElementById("we-upload-box").style.display = "none";
  document.getElementById("we-start-btn").style.display = "block";
}


document.addEventListener("DOMContentLoaded", () => {
  console.log("✅ DOM 已加载，开始绑定事件");
  window.currentIndex = null;
  window.startTime = Date.now();

  const uploadBox = document.getElementById("we-upload-box");
  const fileInput = document.getElementById("we-file-input");
  const startBtn = document.getElementById("we-start-btn");

  imagePreview = document.getElementById("we-image-preview");





  // ===== 上传文件 =====
  fileInput.onchange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const match = file.name.match(/^(\d+)\.png$/);
    if (!match) {
      alert("文件名必须是 1.png ~ 10.png");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      handleImageSelected(reader.result, parseInt(match[1], 10));
    };
    reader.readAsDataURL(file);
  };

  // ===== 模拟选择 =====
  uploadBox.onclick = () => {
    openWeImageSelector();
  };

  window.openWeImageSelector = function () {
    const list = document.getElementById("we-image-list");
    list.innerHTML = "";

    for (let i = 1; i <= 10; i++) {
      const img = document.createElement("img");
      img.src = `./with-explanation-set/${i}.png`;
      img.onclick = () => {
        handleImageSelected(img.src, i); // ⭐关键
        closeWeImageSelector();
      };
      list.appendChild(img);
    }

    document.getElementById("we-image-selector").style.display = "flex";
  };

  window.closeWeImageSelector = function () {
    document.getElementById("we-image-selector").style.display = "none";
  };

  // ===== 开始判定（关键） =====
  startBtn.onclick = async () => {
    console.log("🚀 点击开始判定");

    if (!uploadedDataURL || currentIndex == null) {
      alert("状态异常：未选择图片");
      return;
    }

    const res = await fetch("./with-explanation-set/result.json");
    const data = await res.json();
    const key = `${currentIndex}.png`;
    const result = data[key];

    if (!result) {
      alert("result.json 中没有 " + key);
      return;
    }

    // 1) 灰框里只放热力图
    document.getElementById("we-img-explain").innerHTML =
    `<img src="./with-explanation-set/${result.explanation_image_url}"
      style="max-width:100%; max-height:100%; border-radius:12px;">`;

    // 2) 灰框下面的 legend 显示出来（不占灰框空间）
    const legend = document.getElementById("we-heatmap-legend");
    if (legend) legend.style.display = "block";

    document.getElementById("we-text-explain").innerHTML =
    result.explanation_text.replace(/\n/g, "<br>");


    document.getElementById("we-text-explain").innerHTML =
    result.explanation_text.replace(/\n/g, "<br>");

      console.log("label: ", result.label);
      console.log("confidence: ", result.confidence);
    document.getElementById("we-result").textContent =
      `判定结果：${result.label}（置信度 ${result.confidence}）`;
    document.getElementById("we-result").style.display = "block";
    document.getElementById("we-question-box").style.display = "block";
  };
});

window.weChooseAnswer = function (answer) {
  console.log("✅ 用户选择答案：", answer);
  // 显示“下一张图片”按钮
  document.getElementById("we-next-button").style.display = "block";
};

// ✅ 用户 ID 与答题记录功能补全
const userId = localStorage.getItem("userId") || "unknown";
const answerLog = [];
let startTime = Date.now();

// ✅ 问答按钮点击处理函数
function weChooseAnswer(answer) {
  console.log("📥 用户回答：", answer);

  answerLog.push({
    image: `${currentIndex}.png`,
    answer: answer
  });

  // 保存进 localStorage（按用户 ID 分类）
  const allLogs = JSON.parse(localStorage.getItem("answerLogs")) || {};
  if (!allLogs[userId]) allLogs[userId] = [];
  const duration = Date.now() - startTime;

  allLogs[userId].push({
    image: `${currentIndex}.png`,
    answer: answer,
    type: "image",
    duration: duration,
    timestamp: new Date().toISOString()
  });

  localStorage.setItem("answerLogs", JSON.stringify(allLogs));

  // 隐藏问答框，显示“下一张”按钮
  document.getElementById("we-question-box").style.display = "none";
  const nextBtn = document.getElementById("we-next-button");
  if (nextBtn) nextBtn.style.display = "block";
}


