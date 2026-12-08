# Architecture rules

- Keep the private participant poster in its own page with a pure canvas drawing helper; process images and exports locally without persistence so participant photos never leave the device.
- Scope poster-page theme overrides to its page wrapper so shared navigation, footer and existing routes remain unchanged.