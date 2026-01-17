import { Component, OnInit, ViewChild } from '@angular/core';
import { IonMenu } from '@ionic/angular';
import { Router } from '@angular/router';
import { DbService } from '../services/db.service';
import { UserService } from '../services/user.service';
import * as JSZip from 'jszip';
import { Capacitor } from '@capacitor/core';
import { Filesystem, Directory, Encoding } from '@capacitor/filesystem';

@Component({
  selector: 'app-sum',
  templateUrl: './sum.page.html',
  styleUrls: ['./sum.page.scss'],
  standalone: false,
})
export class SumPage implements OnInit {
 @ViewChild(IonMenu) menu?: IonMenu;

  cid = '';
  cname = '';
  picture: string | undefined;
  files: any[] = [];
  progress = 0;
  isAdmin = false; // set this based on logged-in user
  status = 'Under Review'; // default status

  requiredReports = [
    'police_incident_report',
    'investigation_summary',
    'evidence_history',
    'affidavits',
    'evidence',
  ];

  constructor(private router: Router, private db: DbService, private userService: UserService) {}

  async ngOnInit() {
    const nav = this.router.getCurrentNavigation();
    const state = nav?.extras.state as any;

    if (state) {
      this.cid = state.caseId;
      this.cname = state.caseName;
      this.picture = state.picture;
    }

    this.isAdmin = this.userService.isAdmin();

    // Load existing files for the case to retain progress
    if (this.cid) {
      const existingFiles = await this.db.getFilesByCase(this.cid);
      this.files = existingFiles.map(f => ({
        filename: f.filename,
        data: f.data,
        type: f.type,
        uploadedAt: f.uploadedAt,
        fileType: f.filename.split('.').pop()?.toLowerCase(),
        isExisting: true
      }));
      this.updateProgress();
    }
  }

  toggleMenu() {
    this.menu?.toggle();
  }

  updateProgress() {
    const uploadedTypes = this.files.map(f => f.type);
    const completedCount = this.requiredReports.filter(type =>
      uploadedTypes.includes(type)
    ).length;

    this.progress = Math.floor((completedCount / this.requiredReports.length) * 100);

    if (!this.isAdmin) {
      this.status = this.progress === 100 ? 'Under Review' : 'Incomplete';
    }
  }

  // Admin can mark as complete
  async markComplete() {
    if (!this.isAdmin) return;

    this.status = 'Complete';

    // Save the updated status
    await this.db.updateCase({
      id: this.cid,
      name: this.cname,
      verifiedBy: 'Admin01',
      status: this.status,
      progress: this.progress + '%',
      files: this.files
    });

    alert('Case status updated to Complete!');
  }

  onFileChange(event: any, type: string = 'evidence') {
    const file = event.target.files[0];
    if (!file) return;

    if (this.files.some(f => f.filename === file.name)) {
      alert('This file is already uploaded!');
      event.target.value = '';
      return;
    }

    const allowedTypes = {
      image: ['jpg', 'jpeg', 'png'],
    };
    const ext = file.name.split('.').pop().toLowerCase();
    const isAllowed = Object.values(allowedTypes).some(types => types.includes(ext));
    if (!isAllowed) {
      alert('Invalid file type!');
      event.target.value = '';
      return;
    }
    if (file.size > 500 * 1024 * 1024) {
      alert('File exceeds 500MB');
      event.target.value = '';
      return;
    }

    const reader = new FileReader();
    reader.onload = async (e: any) => {
      this.files.push({
        filename: file.name,
        data: e.target.result,
        type: type,
        uploadedAt: new Date(),
        fileType: ext,
        isExisting: false
      });
      this.updateProgress();

    };
    reader.readAsDataURL(file);

    event.target.value = '';
  }

  onReportFileChange(event: any, reportType: string) {
    const file: File = event.target.files[0];
    if (!file) return;

    const allowedMime = [
      'application/pdf',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'text/plain'
    ];
    const maxSize = 500 * 1024 * 1024;

    if (!allowedMime.includes(file.type)) {
      alert('Invalid report type!');
      event.target.value = '';
      return;
    }
    if (file.size > maxSize) {
      alert('File too large!');
      event.target.value = '';
      return;
    }
    if (this.files.some(f => f.type === reportType)) {
      alert('This report is already uploaded!');
      event.target.value = '';
      return;
    }

    const reader = new FileReader();
    reader.onload = async () => {
      this.files.push({
        filename: file.name,
        data: reader.result,
        type: reportType,
        uploadedAt: new Date(),
        isExisting: false
      });
      this.updateProgress();

    };
    reader.readAsDataURL(file);

    event.target.value = '';
  }

  async submit() {
  if (this.files.length === 0) {
    alert('Please upload at least one file before submitting.');
    return;
  }

  const user = this.userService.getUser();
  if (!user) {
    alert('You must be logged in to upload files');
    return;
  }

  // Log the submission action
  await this.db.addLog({
    caseID: this.cid,
    caseName: this.cname,
    userBadge: user.badgenum,
    filename: 'Case Submitted',
    uploadedAt: new Date()
  });

  const caseStatus = this.isAdmin ? 'Complete' : 'Under Review';

  // Save case info
  await this.db.updateCase({
    id: this.cid,
    name: this.cname,
    verifiedBy: this.isAdmin ? 'Admin01' : 'Pending',
    status: caseStatus,
    progress: this.progress + '%',
    files: this.files,
    picture: this.picture
  });

  // Save each new file to the database and add activity logs (skip existing ones)
  for (const file of this.files) {
    if (!file.isExisting) {
      await this.db.addFile({
        caseID: this.cid,
        filename: file.filename,
        data: file.data,
        type: file.type
      });

      // Add activity log for the uploaded file
      await this.db.addLog({
        caseID: this.cid,
        caseName: this.cname,
        userBadge: user.badgenum,
        filename: file.filename,
        uploadedAt: new Date()
      });
    }
  }

  alert('Files uploaded and progress saved!');
  this.router.navigate(['/cases']);
}

  async exportAsZip() {
    if (this.files.length === 0) {
      alert('No files to export!');
      return;
    }

    if (Capacitor.isNativePlatform()) {
      // Mobile: Save files to device storage
      try {
        const baseDir = Directory.Documents;
        const caseDir = `FIDES_Cases/${this.cid}_files`;

        // Create directory if it doesn't exist
        await Filesystem.mkdir({
          path: caseDir,
          directory: baseDir,
          recursive: true
        });

        // Save each file
        for (const file of this.files) {
          // Extract base64 data
          const base64Data = file.data.split(',')[1];
          const filePath = `${caseDir}/${file.filename}`;

          await Filesystem.writeFile({
            path: filePath,
            data: base64Data,
            directory: baseDir
          });
        }

        alert(`Files saved to Documents/FIDES_Cases/${this.cid}_files/`);
      } catch (error) {
        console.error('Error saving files:', error);
        alert('Failed to save files to device storage');
      }
    } else {
      // Desktop/Web: Create and download ZIP
      const zip = new JSZip();
      const folder = zip.folder('case-files');

      for (const file of this.files) {
        // Convert base64 data to blob
        const response = await fetch(file.data);
        const blob = await response.blob();
        folder?.file(file.filename, blob);
      }

      const zipBlob = await zip.generateAsync({ type: 'blob' });
      const url = window.URL.createObjectURL(zipBlob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${this.cid}_files.zip`;
      a.click();
      window.URL.revokeObjectURL(url);
    }
  }

  async downloadFile(file: any) {
    if (Capacitor.isNativePlatform()) {
      // Mobile: Save file to device storage
      try {
        const base64Data = file.data.split(',')[1];
        const dirPath = 'FIDES_Downloads';
        const filePath = `${dirPath}/${file.filename}`;

        // Create directory if it doesn't exist
        await Filesystem.mkdir({
          path: dirPath,
          directory: Directory.Documents,
          recursive: true
        });

        await Filesystem.writeFile({
          path: filePath,
          data: base64Data,
          directory: Directory.Documents
        });

        alert(`File saved to Documents/FIDES_Downloads/${file.filename}`);
      } catch (error) {
        console.error('Error saving file:', error);
        alert('Failed to save file to device storage or the data is already saved.');
      }
    } else {
      // Desktop/Web: Traditional download
      const a = document.createElement('a');
      a.href = file.data;
      a.download = file.filename;
      a.click();
    }
  }


}
