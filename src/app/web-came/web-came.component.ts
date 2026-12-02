import { CommonModule } from '@angular/common';
import { Component ,viewChild,ElementRef,OnDestroy, ViewChild} from '@angular/core';

@Component({
  selector: 'app-web-came',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './web-came.component.html',
  styleUrl: './web-came.component.css'
})
export class WebCameComponent {
 @ViewChild('videoElement') videoElement!: ElementRef<HTMLVideoElement>;
  @ViewChild('canvasElement') canvasElement!: ElementRef<HTMLCanvasElement>;

  private stream: MediaStream | null = null;
  isCameraOn = false;
  photo: string | null = null;   // base64 image
  errorMessage = '';

  async startCamera(): Promise<void> {
    this.errorMessage = '';

    try {
      this.stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user' },
        audio: false,
      });

      this.isCameraOn = true;

      // DOM update hone ke baad stream attach karo
      setTimeout(() => {
        this.videoElement.nativeElement.srcObject = this.stream;
      });
    } catch (err: any) {
      if (err.name === 'NotAllowedError') {
        this.errorMessage = 'Camera permission denied.';
      } else if (err.name === 'NotFoundError') {
        this.errorMessage = 'No camera found.';
      } else {
        this.errorMessage = 'Could not start camera: ' + err.message;
      }
    }
  }

  capturePhoto(): void {
    const video = this.videoElement.nativeElement;
    const canvas = this.canvasElement.nativeElement;

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    const ctx = canvas.getContext('2d');
    ctx?.drawImage(video, 0, 0, canvas.width, canvas.height);

    // Base64 image (JPEG)
    this.photo = canvas.toDataURL('image/jpeg', 0.9);

    this.stopCamera();   // photo lene ke baad camera band
  }

  retake(): void {
    this.photo = null;
    this.startCamera();
  }

  stopCamera(): void {
    this.stream?.getTracks().forEach((track) => track.stop());
    this.stream = null;
    this.isCameraOn = false;
  }

  ngOnDestroy(): void {
    this.stopCamera();
  }
}
