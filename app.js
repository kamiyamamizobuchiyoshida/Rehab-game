const express = require("express");
const app = express();
const PORT = 3000;

// ---- クイズ定義（ここを自分の画像＆答えに合わせて編集） ----
const QUIZZES = [
  {
    image: "quiz1.jpg",         // public フォルダに置いたファイル名
    answer: "姫路城",           // その画像の答え
    steps: 20                   // 何カウントで全開にするか
  },
  {
    image: "quiz2.jpeg",
    answer: "厳島神社",
    steps: 30
  },
  {
    image: "quiz3.jpg",
    answer: "富士山",
    steps: 25
  }
];
// -----------------------------------------------------------

// 状態
let count = 0;                 // 今の画像に対するカウント
let currentIndex = 0;          // 何枚目の画像か
let lastAnswer = null;         // 「ひとつ前の画像の答え」

app.use(express.json());


app.use((req, res, next) => {
  console.log("[REQ]", req.method, req.url);
  next();
});

function getCurrentQuiz() {
  return QUIZZES[currentIndex];
}

app.post("/event", (req, res) => {
  const quiz = getCurrentQuiz();
  count += 1;
  if (count > quiz.steps) count = quiz.steps; 

  console.log("received event, count =", count, "for quiz", currentIndex);
  res.json({ ok: true, count });
});

app.post("/reset", (req, res) => {
  count = 0;
  console.log("count reset for quiz", currentIndex);
  res.json({ ok: true, count });
});

app.post("/next", (req, res) => {
  const prevQuiz = getCurrentQuiz();
  lastAnswer = prevQuiz.answer;

  currentIndex = (currentIndex + 1) % QUIZZES.length;
  count = 0;

  const nextQuiz = getCurrentQuiz();
  console.log("move to next quiz:", currentIndex);

  res.json({
    ok: true,
    lastAnswer,
    currentIndex,
    image: nextQuiz.image,
    steps: nextQuiz.steps
  });
});

app.get("/status", (req, res) => {
  const quiz = getCurrentQuiz();
  const ratio = Math.min(count / quiz.steps, 1); // 0〜1

  res.json({
    count,
    maxSteps: quiz.steps,
    ratio,
    image: quiz.image,
    currentIndex,
    totalQuizzes: QUIZZES.length,
    lastAnswer
  });
});

app.use(express.static("public"));

app.listen(PORT, () => {
  console.log(`Server running: http://localhost:${PORT}`);
});
