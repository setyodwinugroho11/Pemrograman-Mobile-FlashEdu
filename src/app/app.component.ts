import { Component, OnInit } from '@angular/core';
import { Platform, AlertController } from '@ionic/angular';
import { App } from '@capacitor/app';

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  styleUrls: ['app.component.scss'],
  standalone: false,
})
export class AppComponent implements OnInit {
  showSplash = true;
  fadeOut = false;

  constructor(
    private platform: Platform,
    private alertController: AlertController
  ) {
    this.initializeApp();
  }

  initializeApp() {
    this.platform.ready().then(() => {
      // Prioritas -1 memastikan aksi ini hanya dijalankan di halaman paling awal (root)
      // saat sudah tidak ada history halaman untuk kembali.
      this.platform.backButton.subscribeWithPriority(-1, () => {
        this.showExitConfirm();
      });
    });
  }

  async showExitConfirm() {
    // Mengecek jika ada alert yang sedang terbuka agar tidak dobel
    const alertElements = await this.alertController.getTop();
    if (alertElements) {
      return;
    }

    const alert = await this.alertController.create({
      header: 'Konfirmasi',
      message: 'Apakah Anda yakin ingin keluar dari aplikasi?',
      buttons: [
        {
          text: 'Batal',
          role: 'cancel'
        }, 
        {
          text: 'Keluar',
          role: 'confirm',
          handler: () => {
            App.exitApp();
          }
        }
      ]
    });

    await alert.present();
  }

  ngOnInit() {
    // Mulai animasi fade-out di detik ke-2
    setTimeout(() => {
      this.fadeOut = true;
      // Sembunyikan elemen setelah animasi selesai (500ms kemudian)
      setTimeout(() => {
        this.showSplash = false;
      }, 500);
    }, 2000);
  }
}
