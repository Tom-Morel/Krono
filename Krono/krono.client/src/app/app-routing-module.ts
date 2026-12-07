import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { LoginPage } from './pages/login-page/login-page';
import { HomePage } from './pages/home-page/home-page';
import { AddActivity } from './pages/add-activity/add-activity';
import { Activities } from './pages/activities/activities';

const routes: Routes = [
  { path: 'login_page', component: LoginPage },
  { path: '', component: HomePage },
  { path: 'add_activity', component: AddActivity },
  { path: 'activities', component: Activities },
  { path: '**', redirectTo: '' }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
