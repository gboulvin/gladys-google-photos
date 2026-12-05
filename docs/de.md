# Google Photos

Zeigen Sie Ihre Google-Fotos als Diashow auf dem Gladys-Dashboard.

## Installation

1. Öffnen Sie in Gladys **Integrationen** und dann den Store für externe Integrationen.
2. Suchen Sie **Google Photos** und klicken Sie auf **Installieren**.
3. Warten Sie, bis der Container gestartet ist: Die Integration erscheint in der Liste.

## Konfiguration

Die Integration spricht über die Cloud mit Google Photos, mit Ihren eigenen Google-Zugangsdaten:

1. Erstellen Sie in der [Google Cloud Console](https://console.cloud.google.com/apis/library/photoslibrary.googleapis.com) ein Projekt, aktivieren Sie die **Photos Library API** und erstellen Sie einen OAuth-Client.
2. Besorgen Sie ein Refresh-Token für den Scope `photoslibrary.readonly`.
3. Tragen Sie im Tab **Konfiguration** Client-ID, Client-Secret und Refresh-Token ein. Optional: eine Album-ID (leer = gesamte Mediathek), das Intervall zwischen zwei Fotos (Minuten) und die zufällige Reihenfolge.
4. Speichern Sie und klicken Sie auf **Verbindung testen**: Die Zahl der gefundenen Fotos wird angezeigt.

Hinweis: Google schränkt ein, was die Library API für neue Apps lesen darf. Wird kein Foto gefunden, prüfen Sie Scope und Projekteinstellungen.

## Verwendung

- In Gladys erscheint ein Gerät **Google Photos** (Kamera-Typ): Sein Bild ist das aktuelle Foto. Die Diashow wechselt in jedem Intervall.
- Fügen Sie dem Dashboard das Widget **Foto-Diashow** mit der Taste **Nächstes Foto** hinzu.

## Szenen und Dashboards

- Auslöser **Foto gewechselt**: wird bei jedem automatischen Wechsel ausgelöst. Filter nach Dateiname; die Variablen `filename` und `creation_time` stehen in der Szene bereit.
- Aktion **Nächstes Foto anzeigen**: schaltet die Diashow sofort weiter und liefert `filename` und `creation_time`.
- Widget **Foto-Diashow**: aktuelles Foto, Dateiname und Taste **Nächstes Foto**.

## Hilfe

Eine Frage oder ein Problem? Fragen Sie im [Gladys-Community-Forum](https://community.gladysassistant.com) oder öffnen Sie ein Issue im [GitHub-Repository](https://github.com/gboulvin/gladys-google-photos/issues).
