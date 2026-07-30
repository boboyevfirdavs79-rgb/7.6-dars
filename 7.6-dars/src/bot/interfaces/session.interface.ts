export interface Question {
  text: string;
  correctAnswer: number;
  options: number[];
}

export interface UserSession {
  chatId: number;

  // Paket ma'lumotlari
  packageNumber: number;
  questions: Question[];
  currentQuestionIndex: number;

  // Hozirgi paket statistikasi
  packageCorrect: number;
  packageWrong: number;

  // Umumiy statistika
  totalCorrect: number;
  totalWrong: number;
}