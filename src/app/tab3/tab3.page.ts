import { Component, OnDestroy } from '@angular/core';
import { ToastController, AlertController } from '@ionic/angular';
import { Preferences } from '@capacitor/preferences';

@Component({
  selector: 'app-tab3',
  templateUrl: 'tab3.page.html',
  styleUrls: ['tab3.page.scss'],
  standalone: false,
})
export class Tab3Page implements OnDestroy {
  // States
  mode: 'setup' | 'test' | 'result' = 'setup';
  
  // Data
  testCards: any[] = [];
  
  // Custom Input Form
  pertanyaan: string = '';
  jawaban: string = '';

  // Timer Setup
  durationMinutes: number = 2; // Default 2 menit
  timeRemaining: number = 0; // dalam detik
  timerInterval: any;

  // Test State
  currentCardIndex: number = 0;
  userAnswer: string = '';
  isAnswerChecked: boolean = false;
  isCorrect: boolean = false;
  
  // Stats
  correctCount: number = 0;
  incorrectCount: number = 0;

  constructor(
    private toastCtrl: ToastController,
    private alertCtrl: AlertController
  ) {}

  ngOnDestroy() {
    this.stopTimer();
  }

  async presentToast(msg: string, col: string = 'primary', iconUrl: string = 'information-circle') {
     const toast = await this.toastCtrl.create({
       message: msg,
       duration: 2500,
       color: col,
       position: 'top',
       icon: iconUrl
     });
     toast.present();
  }

  async presentAlert(header: string, message: string) {
    const alert = await this.alertCtrl.create({
      header,
      message,
      buttons: ['OK']
    });
    await alert.present();
  }

  // --- SETUP MODE ---

  async loadFromTab2() {
    const { value } = await Preferences.get({ key: 'flashcards' });
    if (value) {
      const parsed = JSON.parse(value);
      if (parsed && parsed.length > 0) {
        this.testCards = parsed.map((card: any) => ({
          ...card,
          showJawaban: false // Ensure it's hidden initially
        }));
        this.presentToast('Berhasil menarik data Latihan', 'success', 'download-outline');
      } else {
        this.presentAlert('Kosong', 'Data kartu dari Mode Latihan kosong!');
      }
    } else {
      this.presentAlert('Peringatan', 'Tidak ada data dari Mode Latihan yang tersimpan di sistem!');
    }
  }

  addCustomCard() {
    if (this.pertanyaan && this.jawaban) {
      this.testCards.push({
        pertanyaan: this.pertanyaan,
        jawaban: this.jawaban,
        showJawaban: false
      });
      this.pertanyaan = '';
      this.jawaban = '';
      this.presentToast('Soal ditambahkan ke daftar ujian', 'success', 'add-circle-outline');
    } else {
      this.presentToast('Pertanyaan & Jawaban harus diisi', 'warning', 'warning');
    }
  }

  removeCustomCard(index: number) {
    this.testCards.splice(index, 1);
    this.presentToast('Soal dihapus', 'medium', 'trash-outline');
  }

  // --- TEST MODE ---

  startTest() {
    if (this.testCards.length === 0) {
      this.presentAlert('Tunggu Dulu', 'Silakan masukkan minimal 1 kartu sebelum memulai ujian!');
      return;
    }
    if (this.durationMinutes <= 0) {
      this.presentAlert('Error Waktu', 'Waktu ujian harus minimal 1 menit!');
      return;
    }

    // Mengacak susunan kartu ujian (Shuffle)
    this.testCards = this.testCards.sort(() => Math.random() - 0.5);

    this.currentCardIndex = 0;
    this.userAnswer = '';
    this.isAnswerChecked = false;
    this.correctCount = 0;
    this.incorrectCount = 0;

    // Reset visibility
    this.testCards.forEach(c => c.showJawaban = false);

    // Setup Timer
    this.timeRemaining = this.durationMinutes * 60;
    this.mode = 'test';
    
    this.startTimer();
    this.presentToast('Ujian dimulai! Semoga Sukses!', 'tertiary', 'play-outline');
  }

  startTimer() {
    this.stopTimer(); // Ensure no duplicates
    this.timerInterval = setInterval(() => {
      this.timeRemaining--;
      if (this.timeRemaining <= 0) {
        this.stopTimer();
        this.finishTest(true);
      }
    }, 1000);
  }

  stopTimer() {
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
    }
  }

  get formattedTime() {
    const m = Math.floor(this.timeRemaining / 60);
    const s = this.timeRemaining % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  }

  submitAnswer() {
    if (!this.userAnswer.trim()) {
      this.presentToast('Ketikkan jawabanmu terlebih dahulu!', 'warning', 'warning');
      return;
    }

    const actualAnswer = this.testCards[this.currentCardIndex].jawaban.toLowerCase().trim();
    const inputAnswer = this.userAnswer.toLowerCase().trim();

    this.isCorrect = (actualAnswer === inputAnswer);

    if (this.isCorrect) {
      this.correctCount++;
    } else {
      this.incorrectCount++;
    }

    this.isAnswerChecked = true;
    this.testCards[this.currentCardIndex].showJawaban = true; // Auto-flip the card
  }

  nextQuestion() {
    if (this.currentCardIndex < this.testCards.length - 1) {
      this.currentCardIndex++;
      this.userAnswer = '';
      this.isAnswerChecked = false;
    } else {
      this.finishTest(false);
    }
  }

  // --- RESULT MODE ---

  finishTest(timeout: boolean = false) {
    this.stopTimer();
    this.mode = 'result';
    if (timeout) {
      this.presentToast('Waktu Habis!', 'danger', 'alarm-outline');
    } else {
       this.presentToast('Ujian Selesai! Kerja yang bagus!', 'success', 'checkmark-done-outline');
    }
  }

  get scoreNum() {
    if (this.testCards.length === 0) return 0;
    return Math.round((this.correctCount / this.testCards.length) * 100);
  }

  retry() {
    this.mode = 'setup';
  }

  // ✅ TUTORIAL
  async showTutorial() {
    const alert = await this.alertCtrl.create({
      header: 'Petunjuk Penggunaan',
      subHeader: 'Ujian Kompetensi',
      message: 
        'Ujian Kompetensi dirancang untuk menguji seberapa kuat dan cepat daya ingatmu terhadap materi yang telah dilatih.\n\n' +
        '• Siapkan Amunisi: Impor tumpukan kartu dari Mode Latihan, atau buat soal tantangan baru secara spesifik.\n\n' +
        '• Tantangan Waktu: Atur batas durasi ujian (dalam menit), dan mulailah berpacu dengan waktu.\n\n' +
        '• Buktikan Ingatanmu: Ketikkan jawabanmu dengan tepat sebelum waktu habis untuk meraih skor tertinggi!',
      cssClass: 'tutorial-alert',
      buttons: ['Paham']
    });

    await alert.present();
  }
}
