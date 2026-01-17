import { Component, ViewChild, OnInit } from '@angular/core';
import { IonMenu } from '@ionic/angular';
import { Router } from '@angular/router';
import { DbService } from '../services/db.service';
import { UserService } from '../services/user.service'; // 1. Siguraduhing nandito ang import

@Component({
  selector: 'app-cases',
  templateUrl: './cases.page.html',
  styleUrls: ['./cases.page.scss'],
  standalone: false,
})
export class CasesPage implements OnInit {
  @ViewChild(IonMenu) menu?: IonMenu;
  cases: any[] = []; // Functional data source
  filteredCases: any[] = []; // Filtered data for display
  searchTerm: string = '';
  isAdminUser: boolean = false;

  // 2. FIXED: In-inject ang userService sa constructor para mapagana ang logout
  constructor(
    private router: Router,
    private db: DbService,
    private userService: UserService // <--- Ito ang idinagdag natin
  ) {}

  // 3. Functional logout logic intact
  logout() {
    this.userService.logout();
  }

  // Lahat ng existing functionalities mo ay walang bago:
  up(c: any) {
    this.router.navigate(['/upload'], {
      state: {
        caseId: c.id,
        caseName: c.name,
        picture: c.files?.find((f: any) => f.filename.endsWith('.jpg') || f.filename.endsWith('.png'))?.data
      }
    });
  }

  toggleMenu() {
    this.menu?.toggle();
  }

  onInput(ev: any) {
    this.searchTerm = ev.target.value.toLowerCase();
    this.filterCases();
    ev.target.closest('.search-wrapper')?.classList.toggle('has-value', ev.target.value.length > 0);
  }

  filterCases() {
    let filtered = this.cases;

    // Apply search filter
    if (this.searchTerm) {
      filtered = filtered.filter(c =>
        c.id.toLowerCase().includes(this.searchTerm) ||
        c.name.toLowerCase().includes(this.searchTerm) ||
        c.verifiedBy.toLowerCase().includes(this.searchTerm)
      );
    }

    this.filteredCases = filtered;
  }

  async ionViewWillEnter() {
    this.isAdminUser = this.userService.isAdmin();
    const allCases = await this.db.getAllCases();
    const activeCases = allCases.filter(caseData => caseData.status !== 'Complete');
    this.cases = await Promise.all(
      activeCases.map(async (caseData) => {
        const files = await this.db.getFilesByCase(caseData.id);
        return { ...caseData, files };
      })
    );
    this.filterCases();
  }

  async ngOnInit() {
    this.isAdminUser = this.userService.isAdmin();
    const allCases = await this.db.getAllCases();
    const activeCases = allCases.filter(caseData => caseData.status !== 'Complete');
    this.cases = await Promise.all(activeCases.map(async (caseData) => {
      const files = await this.db.getFilesByCase(caseData.id);
      return { ...caseData, files };
    }));
  }
}