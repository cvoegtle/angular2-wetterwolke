import { Injectable } from "@angular/core";

/**
 * Wendet die Theme-Präferenz des Benutzers auf das Dokument an.
 *
 * Die CSS-Property "color-scheme" auf dem html-Element steuert, wie die
 * light-dark()-Farbfunktion des Material-Themes aufgelöst wird:
 *  - "system":    folgt dem Farbschema des Betriebssystems
 *  - "light":     helles Theme
 *  - "dark":      dunkles Theme
 *
 * Beim Start wird die Präferenz zusätzlich durch ein inline-Skript in
 * index.html gesetzt, damit nicht kurz die falschen Farben aufleuchten.
 */
@Injectable()
export class ThemeService {

  /**
   * Setzt das Farbschema des Dokuments gemäß der übergebenen Präferenz.
   */
  public apply(preference: string): void {
    document.documentElement.style.colorScheme =
      preference === "light" ? "light" : preference === "dark" ? "dark" : "light dark";
  }
}