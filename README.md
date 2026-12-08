# Dragon Warrior 2 Randomizer

A randomizer for Dragon Warrior II (NES). This repo picks up where [gameboy9's original Dragon Warrior 2 Randomizer](https://github.com/gameboy9/DW2Randomizer) left off: same randomizer, same flags, same seeds, now maintained here.

- **Play in your browser:** https://sillydabbit.github.io/DW2Randomizer/
- **Windows app:** download the exe from [Releases](https://github.com/sillydabbit/DW2Randomizer/releases).

Both need your own Dragon Warrior II (U) ROM. For the same ROM, seed and flags, they produce byte-identical ROMs, matching the community's 2.10.6a build, so checksums line up between racers.

## Features
- Adjust enemy attributes to DW2 Remix values. **
- Reduce gold and experience requirements to reduce grinding.
- Randomize the world map
- Rename the prince and princess to whatever you want.
- Randomize XP/GP gains.
- Randomize equipment powers, as well as who can equip those items.
- Randomize monster stats and zones.
- Randomize spell learning and spell powers.  (i.e. Firebal could hit all enemies for 80 damage each)
- Randomize hero statistics
- Randomize stores and treasures (but certain items are guaranteed to be found before they are required)
- Four Levels Of Randomization (with an option to not randomize at all)
- Pick any seed from 0 to 2,147,483,647 (over 2 billion), so racers can play the same seed.
- Super speedy battles!
- Prologue automatically skipped.  The game now starts, albeit a bit awkwardly, with the soldier limping into Midenhall's Throne Room.
- All party members are revived with full HP and, with all three characters, MP on a party wipe(AKA ColdAsACod), regardless of save location. (this normally takes effect at the Rhone Shrine)

** If this is done, Army Ant's XP/GP will increase to 6XP/7GP so they are more in line with other enemies in its class.  Also, Metal Babbles' and Metal Slimes' attributes will change so they have a very high chance of running, in line with other Dragon Warrior games.

## Building
Requires the [.NET 8 SDK](https://dotnet.microsoft.com/download) on Windows. Visual Studio is optional.

The randomizer itself lives in `DW2Randomizer.Core`, a UI-free library shared by the Windows app and the web app. Both produce identical ROMs for the same seed and flags.

### Windows app
```
cd DW2Randomizer
dotnet build -c Release
```

The executable is written to `DW2Randomizer/bin/Release/net452/DW2Randomizer.exe`; ship it with `DW2Randomizer.Core.dll` from the same folder. The app still targets .NET Framework 4.5.2, so existing seeds and flags produce the same ROMs.

### Web app
```
dotnet run --project DW2Randomizer.Web
```

This is a Blazor WebAssembly app. The ROM is read and patched entirely in the browser; nothing is uploaded. `dotnet publish DW2Randomizer.Web -c Release` produces a static site in `bin/Release/net8.0/publish/wwwroot`. Every push to `master` deploys it to GitHub Pages.

## Wishlist
- Figure out a way to adjust the interface so magic can be randomized effectively without UI confusion.
- More map sizes (192x192 and 64x64) alongside the 128x128 small map, to shorten completion time further.
- Add an option to shrink dungeons, also to shorten completion time.  All the tiles are 2x2; they can be 1x1 instead.  The lighthouse is a big obstacle though...
- Randomize dungeons (whoa!)

## Special Thanks
- gameboy9, for creating this randomizer.
- juef, for the 2.10.6a checksum fix.

From gameboy9's original thanks:
- Mcgrew, for his [Dragon Warrior 1 Randomizer](https://github.com/mcgrew/dwrandomizer), the inspiration for this randomizer.  Twitch:  http://www.twitch.tv/mcgrew
- joe73ffdq, for his help in finding ROM addresses to make this possible.
- Vaxherd for providing echoing flute fixes and speed text hacks.
- Highspirits, for being the first to give this a try... and the free advertising.  :)  Twitch:  http://www.twitch.tv/highspirits
- Evilash25, for also testing out the randomizer and finding some bugs that needed squashing.  Twitch:  http://www.twitch.tv/evilash25
