import { Component, signal, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-qibla',
  imports: [CommonModule],
  templateUrl: './qibla.html',
})
export class Qibla implements OnInit, OnDestroy {
  // Kaaba coordinates
  private readonly KAABA_LAT = 21.4225;
  private readonly KAABA_LNG = 39.8262;

  qiblaAngle   = signal<number | null>(null);  // degrees from North to Qibla
  compassAngle = signal(0);                     // device heading
  needleAngle  = signal(0);                     // final needle rotation
  status       = signal<'loading' | 'ok' | 'no-sensor' | 'no-location'>('loading');
  cityName     = signal('');
  distance     = signal(0);

  private orientationHandler?: (e: DeviceOrientationEvent) => void;

  constructor() {}

  ngOnInit() {
    this.getLocation();
  }

  ngOnDestroy() {
    if (this.orientationHandler) {
      window.removeEventListener('deviceorientation', this.orientationHandler);
    }
  }

  getLocation() {
    if (!navigator.geolocation) {
      this.status.set('no-location');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      pos => {
        const { latitude, longitude } = pos.coords;
        this.qiblaAngle.set(this.calcQibla(latitude, longitude));
        this.distance.set(this.calcDistance(latitude, longitude));
        this.startCompass();
      },
      () => this.status.set('no-location')
    );
  }

  private startCompass() {
    // iOS 13+ requires permission
    const DevOrient = DeviceOrientationEvent as any;
    if (typeof DevOrient.requestPermission === 'function') {
      DevOrient.requestPermission()
        .then((state: string) => {
          if (state === 'granted') this.listenOrientation();
          else this.status.set('no-sensor');
        })
        .catch(() => this.status.set('no-sensor'));
    } else {
      this.listenOrientation();
    }
  }

  private listenOrientation() {
    this.orientationHandler = (e: DeviceOrientationEvent) => {
      // alpha = compass heading (0=North, clockwise)
      const alpha = e.alpha ?? 0;
      const heading = 360 - alpha; // convert to clockwise from North
      this.compassAngle.set(heading);
      const qibla = this.qiblaAngle();
      if (qibla !== null) {
        this.needleAngle.set(qibla - heading);
      }
      this.status.set('ok');
    };
    window.addEventListener('deviceorientation', this.orientationHandler, true);

    // fallback: if no event fires in 2s, show static mode
    setTimeout(() => {
      if (this.status() === 'loading') {
        this.status.set('no-sensor');
      }
    }, 2000);
  }

  // Bearing from user location to Kaaba
  private calcQibla(lat: number, lng: number): number {
    const φ1 = this.toRad(lat);
    const φ2 = this.toRad(this.KAABA_LAT);
    const Δλ = this.toRad(this.KAABA_LNG - lng);
    const y = Math.sin(Δλ) * Math.cos(φ2);
    const x = Math.cos(φ1) * Math.sin(φ2) - Math.sin(φ1) * Math.cos(φ2) * Math.cos(Δλ);
    return (this.toDeg(Math.atan2(y, x)) + 360) % 360;
  }

  private calcDistance(lat: number, lng: number): number {
    const R = 6371;
    const φ1 = this.toRad(lat), φ2 = this.toRad(this.KAABA_LAT);
    const Δφ = this.toRad(this.KAABA_LAT - lat);
    const Δλ = this.toRad(this.KAABA_LNG - lng);
    const a = Math.sin(Δφ/2)**2 + Math.cos(φ1)*Math.cos(φ2)*Math.sin(Δλ/2)**2;
    return Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a)));
  }

  private toRad(d: number) { return d * Math.PI / 180; }
  private toDeg(r: number) { return r * 180 / Math.PI; }

  requestPermission() {
    this.status.set('loading');
    this.startCompass();
  }
}
