import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})

export class AvatarService {
    avatarUrl: string = 'assets/images/avatar.png';
    portraitUrl: string = 'assets/images/avatar-portrait.webp';
}
