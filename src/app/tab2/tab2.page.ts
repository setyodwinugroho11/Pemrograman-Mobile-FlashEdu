import { Component, OnInit } from '@angular/core';
import { ToastController, AlertController } from '@ionic/angular';
import { Preferences } from '@capacitor/preferences';

@Component({
  selector: 'app-tab2',
  templateUrl: 'tab2.page.html',
  styleUrls: ['tab2.page.scss'],
  standalone: false,
})
export class Tab2Page implements OnInit {

  pertanyaan: string = '';
  jawaban: string = '';

  cards: any[] = [];
  currentIndex: number = 0;

  constructor(private toastCtrl: ToastController, private alertController: AlertController) {}

  async ngOnInit() {
    await this.loadData();
  }

  // ✅ LOAD DATA (NATIVE)
  async loadData() {
    const { value } = await Preferences.get({ key: 'flashcards' });
    if (value) {
      this.cards = JSON.parse(value);
    }
  }

  // ✅ SIMPAN DATA (NATIVE)
  async simpanData() {
    await Preferences.set({
      key: 'flashcards',
      value: JSON.stringify(this.cards)
    });
  }

  // ✅ SHOW TOAST NOTIFICATION
  async presentToast(msg: string, col: string = 'success', iconName: string = 'checkmark-circle-outline') {
    const toast = await this.toastCtrl.create({
      message: msg,
      duration: 2000,
      position: 'top',
      color: col,
      icon: iconName
    });
    toast.present();
  }

  // ✅ TAMBAH KARTU
  async tambahKartu() {
    if (this.pertanyaan && this.jawaban) {
      this.cards.push({
        pertanyaan: this.pertanyaan,
        jawaban: this.jawaban,
        showJawaban: false
      });

      this.pertanyaan = '';
      this.jawaban = '';

      this.currentIndex = this.cards.length - 1;

      await this.simpanData();
      this.presentToast('Kartu berhasil ditambahkan dan disimpan!');
    } else {
      this.presentToast('Kolom tidak boleh kosong!', 'warning', 'warning');
    }
  }
  
  // ✅ HAPUS KARTU
  async hapusKartu() {
    if (this.cards.length > 0) {
      this.cards.splice(this.currentIndex, 1);
      
      if (this.currentIndex >= this.cards.length) {
        this.currentIndex = Math.max(0, this.cards.length - 1);
      }
      
      await this.simpanData();
      this.presentToast('Kartu telah dihapus', 'medium', 'trash-outline');
    }
  }

  // ✅ FLIP
  toggleCard(card: any) {
    card.showJawaban = !card.showJawaban;
  }

  // ✅ NEXT
  nextCard() {
    if (this.cards.length > 0) {
      this.currentIndex = (this.currentIndex + 1) % this.cards.length;
      this.cards[this.currentIndex].showJawaban = false;
    }
  }

  // ✅ PREV
  prevCard() {
    if (this.cards.length > 0) {
      this.currentIndex =
        (this.currentIndex - 1 + this.cards.length) % this.cards.length;
      this.cards[this.currentIndex].showJawaban = false;
    }
  }

  // ✅ TUTORIAL
  async showTutorial() {
    const alert = await this.alertController.create({
      header: 'Petunjuk Penggunaan',
      subHeader: 'Mode Latihan',
      message: 
        'Mode Latihan dirancang sebagai metode hafalan menggunakan konsep kartu pintar (Flashcard).\n\n' +
        '• Buat Materi: Pecah materimu ke dalam bentuk Pertanyaan dan Jawaban, lalu simpan ke tumpukan.\n\n' +
        '• Menghafal: Baca pertanyaan pada kartu, coba ingat jawabannya, lalu tap (tekan) kartu untuk membaliknya dan mencocokkan jawabanmu!\n\n' +
        '• Evaluasi: Gunakan tombol panah untuk berpindah kartu. Jika sudah hafal, tekan tombol Hapus.',
      cssClass: 'tutorial-alert',
      buttons: ['Paham']
    });

    await alert.present();
  }

}