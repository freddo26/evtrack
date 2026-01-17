import { NgModule } from '@angular/core';
import { PreloadAllModules, RouterModule, Routes } from '@angular/router';
import { AuthGuard } from './guards/auth.guard';

const routes: Routes = [
  {
    path: 'home',
    loadChildren: () => import('./home/home.module').then( m => m.HomePageModule)
  },
  {
    path: '',
    redirectTo: 'home',
    pathMatch: 'full'
  },
  {
    path: 'homepage',
    loadChildren: () => import('./homepage/homepage.module').then( m => m.HomepagePageModule)
  },
  {
    path: 'upload',
    loadChildren: () => import('./upload/upload.module').then( m => m.UploadPageModule)
  },
  {
    path: 'activitylog',
    loadChildren: () => import('./activitylog/activitylog.module').then( m => m.ActivitylogPageModule)
  },
  {
    path: 'cases',
    loadChildren: () => import('./cases/cases.module').then( m => m.CasesPageModule)
  },
  {
    path: 'admin',
    loadChildren: () => import('./admin/admin.module').then( m => m.AdminPageModule),
    canActivate: [AuthGuard]
  },
  {
    path: 'uploadnewcase',
    loadChildren: () => import('./uploadnewcase/uploadnewcase.module').then( m => m.UploadnewcasePageModule)
  },
  {
    path: 'seecompleted',
    loadChildren: () => import('./seecompleted/seecompleted.module').then( m => m.SeecompletedPageModule)
  },
  {
    path: 'sum',
    loadChildren: () => import('./sum/sum.module').then( m => m.SumPageModule)
  },
];

@NgModule({
  imports: [
    RouterModule.forRoot(routes, { preloadingStrategy: PreloadAllModules })
  ],
  exports: [RouterModule]
})
export class AppRoutingModule { }
