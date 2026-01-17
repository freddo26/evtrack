import { Component, OnInit, ViewChild} from '@angular/core';
import { Router } from '@angular/router';
import { DbService } from '../services/db.service';
import { UserService } from '../services/user.service';
import { IonMenu } from '@ionic/angular';

@Component({
  selector: 'app-uploadnewcase',
  templateUrl: './uploadnewcase.page.html',
  styleUrls: ['./uploadnewcase.page.scss'],
  standalone: false,
})
export class UploadnewcasePage implements OnInit {
  cid = '';
  cname = '';
  c = '';
  files: any[] = [];
  isAdminUser: boolean = false;

  constructor(private db: DbService, private userService: UserService, private router: Router) {}

  ngOnInit() {
    this.isAdminUser = this.userService.isAdmin();
  }

  async onFileChange(event: any) {

    if (this.files.length >= 1) {
    alert('Only 1 image can be uploaded per case.');
    return;
        }

    const file = event.target.files[0];
    if (!file) return;

    const allowed = ['jpg','jpeg','png'];
    const ext = file.name.split('.').pop().toLowerCase();
    if (!allowed.includes(ext)) {
      alert('Invalid file type');
      return;
    }

    const reader = new FileReader();
    reader.onload = async (e: any) => {
      const base64Data = e.target.result;
      this.files.push({
        filename: file.name,
        data: base64Data,
        type: 'crime_scene',
        uploadedAt: new Date()
      });
    };
    reader.readAsDataURL(file);
  }

async submit() {
  console.log('Submit called');

  if (!this.cid || !this.cname) {
    alert('Please fill Case ID and Case Name');
    return;
  }

  if (this.files.length === 0) {
    alert('Please upload a crime scene image');
    return;
  }

  const user = this.userService.getUser();
  if (!user) {
    alert('You must be logged in to upload files');
    return;
  }

  try {
    // Save / add case
    const picture = this.files.length > 0 ? this.files[0].data : undefined;
    await this.db.addCase({
      id: this.cid,
      name: this.cname,
      status: 'Under Review',
      verifiedBy: 'Pending',
      progress: '0%',
      picture: picture,
      files: []
    });

    // Save files + activity logs
    for (const file of this.files) {
      // Save file in the files store
      await this.db.addFile({
        caseID: this.cid,
        filename: file.filename,
        data: file.data,
        type: file.type
      });

       await this.db.addLog({
        caseID: this.cid,
        caseName: this.cname,
        userBadge: user.badgenum,
        filename: file.filename,
        uploadedAt: new Date()
      });
    }
    alert('Case and files saved successfully!');
    this.cid = '';
    this.cname = '';
    this.files = [];

    this.router.navigate(['/admin']);

  } catch (error) {
    console.error('Error during upload:', error);
    alert('Upload failed. Check console.');
  }
}

    @ViewChild(IonMenu) menu?: IonMenu;

    toggleMenu() {
    this.menu?.toggle();
  }

  logout() {
    this.userService.logout();
  }
}