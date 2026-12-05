# Google Photos

Show your Google Photos pictures as a slideshow on the Gladys dashboard.

## Installation

1. In Gladys, open **Integrations**, then the external integrations store.
2. Search for **Google Photos** and click **Install**.
3. Wait for the container to start: the integration shows up in the list.

## Configuration

The integration talks to Google Photos through the cloud, with your own Google credentials:

1. In the [Google Cloud console](https://console.cloud.google.com/apis/library/photoslibrary.googleapis.com), create a project, enable the **Photos Library API** and create an OAuth client.
2. Get a refresh token for the `photoslibrary.readonly` scope.
3. In the **Configuration** tab, fill in the client ID, the client secret and the refresh token. Optionally give an album ID (empty = whole library), the interval between two photos (minutes) and the random order.
4. Save, then click **Test the connection**: the number of photos found is shown.

Note: Google restricts what the Library API can read for recent apps. If no photo is found, check the scope and your Google Cloud project settings.

## Usage

- A **Google Photos** device (camera type) appears in Gladys: its image is the current photo. The slideshow moves on every interval.
- Add the **Photo slideshow** widget to a dashboard to see the photos, with a **Next photo** button.

## Scenes and dashboards

- Trigger **Photo changed**: fires each time the slideshow moves on by itself. Filter on the file name; the variables `filename` and `creation_time` are available in the scene.
- Action **Show the next photo**: moves the slideshow now, and returns `filename` and `creation_time`.
- Widget **Photo slideshow**: current photo, file name and a **Next photo** button.

## Help

A question or a problem? Ask on the [Gladys community forum](https://community.gladysassistant.com) or open an issue on the [GitHub repository](https://github.com/gboulvin/gladys-google-photos/issues).
