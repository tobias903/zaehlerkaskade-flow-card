# Zaehlerkaskade Stromfluss Card

Animierte Stromfluss-Karte fuer Home Assistant, die eine Zaehlerkaskade abbildet:
Netz → Zaehler 1 (Haus + Waermepumpe) → Zaehler 2 (alles ausser WP) → PV, Batterie, EG, OG, Allgemein, Wallboxen.

## Installation (HACS)
1. HACS → Dreipunkte-Menue → Benutzerdefinierte Repositories
2. Repository-URL eintragen, Kategorie **Dashboard**
3. Karte installieren und Home Assistant neu laden

## Konfiguration
```yaml
type: custom:zaehlerkaskade-flow-card
glass: false     # true = transparente Glas-Optik fuer Glass-Dashboards
entities:        # optional, Standardwerte siehe unten
  z1: sensor.sm_all_total_active_power
  z2: sensor.solarnet_leistung_netzbezug
  z2_out: sensor.solarnet_leistung_netzeinspeisung
  wp: sensor.current_power_wp
  eg: sensor.sm_eg_total_active_power
  og: sensor.sm_og_total_active_power
  allg: sensor.current_power_allgemeinstrom
  home_wo_wb: sensor.current_power_home_wo_wb
  pv: sensor.solarnet_pv_leistung
  bat: sensor.solarnet_leistung_von_der_batterie   # positiv = Entladen
  soc: sensor.byd_battery_box_premium_hv_ladezustand
  wb: sensor.wallboxes_power_charging
```
