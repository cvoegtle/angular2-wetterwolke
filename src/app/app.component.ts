import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs/operators';
import { WeatherDataService } from "./services/weather-data.service";
import { ConfigurationService } from "./services/configuration.service";

@Component({
  standalone: false,
  selector: 'app-root',
  templateUrl: 'app.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ['app.component.css']
})
export class AppComponent implements OnInit {
  public title: string = 'Wetter Wolke';
  public updateTime: Date;

  constructor(private weatherService: WeatherDataService,
              private router: Router,
              private configurationService: ConfigurationService) {
    this.weatherService.weatherChanged.subscribe(updateTs => this.updateTime = updateTs);
    this.router.events
        .pipe(filter(event => event instanceof NavigationEnd))
        .subscribe(() => this.updateTitle());
  }

  ngOnInit() {
    this.updateTitle();
  }

  /**
   * Shows the station name in the title bar while a station's diagrams are
   * displayed; the app name otherwise.
   */
  private updateTitle() {
    const match = /\/diagrams\/([^/]+)/.exec(this.router.url);
    const location = match ? match[1] : null;
    if (!location || location == 'global') {
      this.title = 'Wetter Wolke';
      return;
    }
    this.configurationService.fetchConfiguration().subscribe(configuration => {
      const station = (configuration.locations || []).find(loc => loc.location == location);
      this.title = station && station.city ? station.city : 'Wetter Wolke';
    }, error => this.title = 'Wetter Wolke');
  }

}