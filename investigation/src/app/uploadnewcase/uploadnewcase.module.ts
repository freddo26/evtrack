import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { UploadnewcasePageRoutingModule } from './uploadnewcase-routing.module';

import { UploadnewcasePage } from './uploadnewcase.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    UploadnewcasePageRoutingModule
  ],
  declarations: [UploadnewcasePage]
})
export class UploadnewcasePageModule {}
