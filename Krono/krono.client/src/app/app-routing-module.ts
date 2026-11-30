import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { LoginPage } from './pages/login-page/login-page';
import { HomePage } from './pages/home-page/home-page';
import { AddActivity } from './pages/add-activity/add-activity';
import { Activities } from './pages/activities/activities';

const routes: Routes = [
  { path: '', component: LoginPage },
  { path: 'home_page', component: HomePage },
  { path: 'add_activity', component: AddActivity },
  { path: 'activities', component: Activities }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
