import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { SeecompletedPage } from './seecompleted.page';

const routes: Routes = [
  {
    path: '',
    component: SeecompletedPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class SeecompletedPageRoutingModule {}
