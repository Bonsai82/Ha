# Mein Zuhause – eigene Haussteuerung

Installierbare Web-App (PWA) für Home Assistant, Ordner `haus/`.

- **Energie**: animiertes Haus mit allen Flüssen (Solar, Netz, Batterie, Wärmepumpe, Haushalt, Wallbox), „Woher kommt der Strom?", Tageswerte, 24-h-Verlauf
- **Auto**: Wallbox (Lademodus umschaltbar), Ladestand/Reichweite beider Fahrzeuge
- **Heizung**: Wärmepumpen-Karte, alle Thermostate, Soll ±0,5 °C, Modus
- **Licht**: Schalter + Dimmer, nach Räumen filterbar, „Alle aus"
- **Geräte**: Steckdosen/Schalter, Garagentor

## Einrichten
1. Ordner `haus/` nach `/config/www/haus/` in Home Assistant kopieren.
2. Aufrufen: `http://<HA-Adresse>:8123/local/haus/index.html`
3. In HA unter Profil → Sicherheit ein **Langzeit-Zugriffstoken** erstellen, in der App (⚙) eintragen.
4. Optional zum Homescreen hinzufügen. Vorschau ohne HA: `index.html?demo`.

Sensoren/Vorzeichen stehen oben im Skript in `CFG` (z. B. falls eine Batterie umgekehrt zählt).
