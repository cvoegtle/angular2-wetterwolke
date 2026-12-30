import { Component, Input, OnChanges, OnInit, SimpleChanges, ChangeDetectionStrategy } from '@angular/core';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { Diagram } from "../services/diagram";

@Component({
  standalone: false,
  selector: 'app-diagram-viewer',
  templateUrl: './diagram-viewer.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ['./diagram-viewer.component.css']
})
export class DiagramViewerComponent implements OnInit, OnChanges {
  @Input() diagrams: Diagram[];
  @Input() image: number;
  public index: number;
  private urlCache: Map<string, SafeResourceUrl> = new Map();
  private loadedUrls: Set<string> = new Set();

  constructor(private sanitizer: DomSanitizer) { }

  ngOnInit() {
  }

  isLoaded(url: string): boolean {
    return this.loadedUrls.has(url);
  }

  onIframeLoad(url: string) {
    this.loadedUrls.add(url);
  }

  sanitizeUrl(url: string): SafeResourceUrl {
    let cached = this.urlCache.get(url);
    if (!cached) {
      cached = this.sanitizer.bypassSecurityTrustResourceUrl(url);
      this.urlCache.set(url, cached);
    }
    return cached;
  }

  ngOnChanges(changes: SimpleChanges) {
    for (let propName in changes) {
      if (propName == 'image') {
        window.setTimeout(this.setIndex, 100, this, this.image);
      }
    }
  }

  setIndex(viewer: DiagramViewerComponent, image: number) {
    if (!image) {
      image = 0;
    }
    viewer.index = image;
  }

}
