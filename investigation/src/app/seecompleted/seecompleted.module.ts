import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { SeecompletedPageRoutingModule } from './seecompleted-routing.module';

import { SeecompletedPage } from './seecompleted.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    SeecompletedPageRoutingModule
  ],
  declarations: [SeecompletedPage]
})
export class SeecompletedPageModule {}
