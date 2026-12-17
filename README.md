# dailyindiegame-steam-ownership-check

A Tampermonkey userscript that marks every Steam store link on DailyIndieGame with a badge showing whether you own the game.

## What it does

On `dailyindiegame.com` the script finds all `store.steampowered.com/app/<id>` links and adds a badge after each one:

- ✔ green: the game is in your Steam library
- ✖ red: the game is not in your Steam library
- ? grey: your Steam library could not be read (usually because you are not logged in to Steam in this browser)

The owned-apps list comes from Steam's `dynamicstore/userdata` endpoint, using your browser's existing Steam login cookies. It is cached for 10 minutes.

## Installation

1. Install [Tampermonkey](https://www.tampermonkey.net/).
2. Open `dailyindiegame-steam-ownership-check.user.js` from this repository and install it.
3. Log in to [store.steampowered.com](https://store.steampowered.com/) in the same browser.

The script updates itself through `@updateURL`.

## License

GPL-3.0-or-later
