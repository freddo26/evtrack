import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { UploadnewcasePage } from './uploadnewcase.page';

const routes: Routes = [
  {
    path: '',
    component: UploadnewcasePage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class UploadnewcasePageRoutingModule {}
