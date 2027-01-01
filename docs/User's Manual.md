# myPhotoDiary — User's Manual

> Written for myPhotoDiary **2.10**. Keyboard shortcuts are in §2.4; the
> remaining tips are in §14.

Audience: someone using an already-running myPhotoDiary instance to
browse, upload, tag, and share their family photos and videos — on
desktop or on a phone/tablet. For installing/administering the server
itself, see the [Installation Guide](Installation%20Guide.md).

## Table of Contents

1. [Getting Started](#1-getting-started)
2. [Desktop: Gallery Screen](#2-desktop-gallery-screen)
3. [Desktop: Uploading Pictures and Videos](#3-desktop-uploading-pictures-and-videos)
4. [Desktop: Tags](#4-desktop-tags)
5. [Desktop: Search Screen](#5-desktop-search-screen)
6. [Desktop: Sharing a Picture, a Sequence or a Search Result](#6-desktop-sharing-a-picture-a-sequence-or-a-search-result)
7. [Desktop: Sequence Geolocation](#7-desktop-sequence-geolocation)
8. [Desktop: Admin Screen](#8-desktop-admin-screen)
9. [Mobile: Getting Around](#9-mobile-getting-around)
10. [Mobile: Viewing Pictures](#10-mobile-viewing-pictures)
11. [Mobile: Publishing, Camera and Filming](#11-mobile-publishing-camera-and-filming)
12. [Mobile: Searching](#12-mobile-searching)
13. [Account Settings](#13-account-settings)
14. [Tips](#14-tips)
15. [Gallery 3.0 (preview)](#15-gallery-30-preview)
16. [Glossary](#16-glossary)

---

## 1. Getting Started

### How to publish your photos

Whether you take pictures with a smartphone or a dedicated camera, myPhotoDiary makes it easy to publish your photos and short videos, organize your collection, and share your memories with family and friends.

Your workflow will depend on the equipment you use:

- Smartphones and tablets — If your device is connected to the Internet through Wi-Fi or a mobile     network (4G/5G), simply open myPhotoDiary in your browser and publish selected photos or short videos directly from your photo gallery.
- Digital cameras — If you use a compact or mirrorless camera, you will typically transfer your   pictures from the camera's memory card to a computer first. After selecting and processing your best shots, connect to myPhotoDiary through your browser and publish them.

### What happens after you publish?

Once published, your photos and videos are automatically indexed and stored by myPhotoDiary, making them easy to browse and search.

You can share your published photos and sequences with family and friends. Depending on their access permissions, they can also comment on and rate photos or entire sequences, helping everyone remember the people, places, and stories behind each event.

Your collection is hosted on your myPhotoDiary instance. Whether it is accessible over the Internet depends on how your instance is configured.

### Signing in to myPhotoDiary

To get started, open your myPhotoDiary instance's URL in a web browser and sign in using the username and password provided by your administrator.

One account, any device. Your account works on both desktop and mobile interfaces, so there is no need to create separate accounts or configure anything specific to your device.

- If the username or password is wrong, the form stays on screen with an
  "Invalid username or password." message underneath it — check with an
  administrator if this keeps happening rather than retrying blindly.
- **First time only, for the administrator**: a brand-new instance
  creates a bootstrap account the very first time it starts —
  `admin` / `admin`. That's a well-known default, not meant to be kept.
  Sign in with it once, then go straight to **Admin → Users** and change
  its password (§8) before doing anything else with the instance.

<figure>
<img src="images/desktop-login.png" alt="Sign-in screen, desktop">
<figcaption>Sign-in screen, desktop</figcaption>
</figure>

The app automatically shows a different, purpose-built interface
depending on the device you're signing in from — a phone or tablet gets
a touch-first interface of its own (§9 onward), not just a resized copy
of the desktop screens covered in §2–§8. There's no setting to switch
between them manually; it's decided each time the app loads.

<figure>
<img src="images/mobile-login.jpg" alt="Sign-in screen, mobile" width="400">
<figcaption>Sign-in screen, mobile</figcaption>
</figure>

On a new installation, the Gallery opens on a default welcome photo,
stored in the **Root** folder of the directory tree. Replace it with
your own photo or video (see the "Welcome photo" tip, §14).

<figure>
<img src="images/desktop-gallery-after-install.png" alt="The Gallery right after installation, showing the default welcome photo">
<figcaption>The Gallery right after installation, with the default welcome photo</figcaption>
</figure>

## 2. Desktop: Gallery Screen

### 2.1 Layout: directory tree, viewer, and filmstrip

<figure>
<img src="images/desktop-gallery.png" alt="Gallery screen">
<figcaption>Gallery screen</figcaption>
</figure>

- **Left sidebar**: "Publish pictures" and "Sequence geolocation"
  buttons at the top (§3, §7); below them, the **directory tree** — your
  whole collection, organized as `year / month / sequence`. Click any
  row to expand it and jump straight to it, in one click. In the example above, the current sequence is 
  indexed as "2025/11/Var images" where **"Var images"** is the sequence name.

  The small number badge next to a row is how
  many pictures it directly contains: 13 images in "Var images". 
  Selecting a sequence that's never
  been browsed before indexes it automatically; there's nothing to do
  first.

  Within a month, sequences are listed in the order they were taken (by
  the date of their first picture); a sequence not yet indexed comes
  last. Years and months are in numerical order.
- **Center**: the current picture, filling as much of the window as it
  can.
- **Right — the filmstrip**: every picture in the current sequence, one
  thumbnail per row, with the current one outlined in white. Pictures
  are in the order they were taken (oldest first, then by file name);
  a picture with no date comes last. Click any
  thumbnail to jump straight to it; the strip scrolls and recenters on
  the current picture automatically as you move through the sequence.
  Plain gray tiles may fill out leftover space at the bottom of a short
  strip.
- **Top-right — the language selector**: the two-letter code (**EN** in
  the screenshot above) switches the whole interface between English,
  French, German, and Spanish. Your choice is remembered the next time
  you sign in. "Sign out" sits right next to it.
- **Bottom bar**: a thin band along the bottom of every screen, carrying
  the myPhotoDiary banner ("Powered by myPhotoDiary"). It's purely
  informative — nothing in it is clickable.

### 2.2 Hovering the picture: the control bar

<figure>
<img src="images/desktop-gallery-top-buttons.png" alt="The control bar, revealed by hovering the top edge of the picture">
<figcaption>The control bar, revealed by hovering the top edge of the picture</figcaption>
</figure>

Move the mouse to the top edge of the picture to reveal the control bar,
plus the previous/next arrows at the picture's left and right edges.
From left to right:

<table>
<tr>
<td align="center" width="64"><img src="images/icons/sequence-link.svg" width="48" alt="Sequence link"></td>
<td><b>Sequence link</b> — copies a share link to the <i>whole sequence</i> the current picture belongs to. See §6.</td>
</tr>
<tr>
<td align="center" width="64"><img src="images/icons/picture-link.svg" width="48" alt="Picture link"></td>
<td><b>Picture link</b> — copies a share link to <i>this one picture</i>. See §6.</td>
</tr>
<tr>
<td align="center" width="64"><img src="images/icons/comment.svg" width="48" alt="Comment"></td>
<td><b>Comment</b> — shows the post-it with the sequence's and the picture's comments (§2.3), exactly as hovering it would; it fades out again after the usual delay.</td>
</tr>
<tr>
<td align="center" width="64"><img src="images/icons/play.png" width="48" alt="Play"></td>
<td><b>Play</b> (in the middle) — starts a slideshow through the current sequence, advancing automatically; the button becomes Pause while it's running. The delay between pictures is a personal setting (§13).</td>
</tr>
<tr>
<td align="center" width="64"><img src="images/icons/edit.svg" width="48" alt="Edit picture"></td>
<td><b>Edit picture</b> — opens the picture editor: rotate, crop, or straighten the picture (§2.5). Not shown for a video, which can't be edited.</td>
</tr>
<tr>
<td align="center" width="64"><img src="images/icons/delete.png" width="48" alt="Delete"></td>
<td><b>Delete</b> — deletes the current picture, after asking for confirmation. This cannot be undone.</td>
</tr>
<tr>
<td align="center" width="64"><img src="images/icons/hd.svg" width="48" alt="HD"></td>
<td><b>HD</b> — shows the pictures at their <i>full resolution</i> instead of the lighter version used normally; the button turns white while HD is on. Click it again to go back. It stays on while you browse, until you click it again, leave the screen or reload the page. Full-resolution files are much heavier (often 5–20 MB), so each picture takes longer to appear on a slow connection, with a progress bar meanwhile. Not shown for a video.</td>
</tr>
<tr>
<td align="center" width="64"><img src="images/icons/full-screen.png" width="48" alt="Full-screen"></td>
<td><b>Full-screen</b> — expands the picture to fill the whole browser window; the same button exits full-screen again.</td>
</tr>
<tr>
<td align="center" width="64"><img src="images/icons/left.png" width="48" alt="Previous"> <img src="images/icons/right.png" width="48" alt="Next"></td>
<td><b>Previous / Next</b> (left/right edges of the picture) — previous/next picture in the current sequence, same as the ← and → arrow keys (§2.4).</td>
</tr>
</table>

### 2.3 Picture and sequence comments and tags

<figure>
<img src="images/desktop-gallery-postit.png" alt="The post-it, showing both comments">
<figcaption>The post-it, showing both comments</figcaption>
</figure>

The **post-it** note over the picture holds two comments at once: the
current *sequence's* comment above the divider line, and the current
*picture's* own comment below it. It's hidden by default — hover it (or
click the **Comment** button of the control bar, §2.2) to reveal it
temporarily, or click it to keep it visible (pinned) until you move the
mouse away; either way it fades out again after a delay set in
Admin → Configure (§8.2). Click either half to open that comment for
editing.

<figure>
<img src="images/desktop-sequence-comment.png" alt="Editing a sequence's comment, group, and tags">
<figcaption>Editing a sequence's comment, group, and tags</figcaption>
</figure>

Clicking the **sequence** half opens this popup, titled with the
sequence's own path:
- **Sequence comment** — saved automatically as soon as you click
  outside the field, no separate save button.
- **Group** — only shown if you're allowed to move this sequence to a
  different group at all (§8.1); moves the whole sequence, with
  everything in it, to whichever group you pick.
- **Tags** — see below.
- **Rename…** — reveals two fields, filled in with the sequence's
  current **Name** and **Date** (`MM/YYYY`, the month and year it's filed
  under). Change either one or both, then **Save**:
  - a new name renames the sequence; the name is a single name: it can't
    contain `/` or `\`, nor start with a dot;
  - a new date moves the whole sequence, with all its pictures, to that
    month in the `year/month/sequence` tree — for instance when a
    camera's clock was wrong. If its old month or year is left empty,
    it disappears from the tree.

  A date that isn't `MM/YYYY` (a month from 01 to 12 — `8/2026` is fine
  too) shows an error and nothing is moved. Moving doesn't change the
  pictures' own capture dates (recorded by the camera). The Date field
  only appears for a sequence filed as `year/month/name`.

  **Merging two sequences**: if a sequence with the new name already
  exists (in the same month, or in the new month), you're asked whether
  to merge into it, with the number of pictures on each side. **Cancel**
  changes nothing. **OK** moves all of this sequence's pictures, with
  their comments, ratings and tags, into the existing sequence, then
  removes this one:
  - a picture whose file name is already used there gets a suffix
    (`IMG_1234.jpg` becomes `IMG_1234-2.jpg`), so nothing is overwritten;
  - the existing sequence keeps its own comment, followed by this one's;
    the tags of both are combined; its group, location and date stay,
    unless it had none;
  - if the two sequences are in different groups, the message says so:
    the moved pictures take the existing sequence's group, which can
    change who sees them;
  - sub-sequences move too, but the merge is refused if both have a
    sub-sequence with the same name;
  - links shared to the removed sequence keep working, and still show
    only the pictures that came from it (with its own comment), never
    the other pictures of the sequence it was merged into.

  Merging needs the right to edit both sequences.

<figure>
<img src="images/desktop-sequence-comment-rename.png" alt="The Rename fields: renaming a sequence and moving it to another month">
<figcaption>Renaming a sequence and moving it to another month</figcaption>
</figure>

In this example, saving would rename `2025/11/Var images` to
`Provence images` and move it to November 2024 in one step: the
sequence becomes `2024/11/Provence images`. **Cancel** hides the two
fields again without changing anything.

> **About groups**: by default, every user and every picture sequence
> belongs to the same single group, `public` — and we recommend leaving
> it that way unless you have a specific reason not to; it's the
> simplest setup and needs no thought from anyone. Groups are a more
> advanced topic: they let you segment your audience, restricting a
> subset of users to a subset of sequences. For example, you could
> create a separate group for a one-off event like a wedding, and admit
> a wider circle of people to view and contribute pictures to *that*
> group specifically, without giving them access to the rest of your
> collection. See §8.1 for creating groups and assigning people to them.

<figure>
<img src="images/desktop-picture-comment.png" alt="Editing a picture's comment, rating, and tags">
<figcaption>Editing a picture's comment, rating, and tags</figcaption>
</figure>

Clicking the **picture** half opens this popup instead, titled with the
picture's own filename and, if known, when it was taken:
- **Picture comment** — same auto-save-on-click-away behavior as the
  sequence comment above.
- **Rating** — click a star to rate the picture 1 to 4; saved
  immediately.
- **Tags** — see below.
- **Download original** — saves this one picture's full-resolution
  original to your computer.
- **Rename / Move…** — changes the picture's file name, moves it to
  another sequence, or both (videos too). Type the new name (the
  extension, such as `.jpg`, stays as it is), and to move it click
  **Change…** and pick the sequence in the tree. Its comment, rating and
  tags go with it, and links already shared for this picture keep
  working. What it showed from its old sequence (the sequence comment
  and tags) becomes that of the new sequence — the form reminds you.
  A name already used in the target sequence is refused: choose another
  one. Moving a picture into another sequence needs the right to edit
  that sequence too.

**Tags**, on both popups: a multi-select list — Ctrl/Cmd-click to pick
more than one. Selecting a tag automatically selects its parent tags too
(so picking "cat" under "Fauna" also tags the picture or sequence
"Fauna"). To create a brand-new tag on the spot instead of picking an
existing one, type its name in the field below the list and click
**Add** — it's created and assigned in one step, without leaving this
popup. (Managing the tag tree itself — renaming, deleting, or
reorganizing tags — is done from Admin → Tags instead, §8.4.)

### 2.4 Tips and keyboard shortcuts

These work anywhere the picture viewer is showing — Gallery (§2) and
Search (§5) alike — as long as focus isn't sitting in a text field, and
as long as no popup (§2.3, §2.5, §7, or any Admin form) is currently open;
close whatever's open first if a shortcut doesn't seem to do anything.

| Key | Does the same as |
|---|---|
| ← | The **‹** arrow (§2.2) — previous picture |
| → | The **›** arrow (§2.2) — next picture |
| ↓ | The **Play**/Pause button (§2.2) — starts or stops the slideshow |
| Escape | Exiting full-screen (§2.2) — only if already in full-screen; it never *enters* full-screen |
| ↑ | Exits full-screen first if it was active, then moves up to the current sequence's parent directory in the tree |

One difference worth knowing: **↑** only moves up the tree on the
Gallery screen — Search has no directory tree position to move "up"
from, so there it only ever exits full-screen, without navigating
anywhere.

### 2.5 Editing a picture: rotate, crop, transform

<figure>
<img src="images/desktop-image-editor-icon.png" alt="The Edit picture button in the control bar">
<figcaption>The Edit picture button in the control bar</figcaption>
</figure>

<figure>
<img src="images/desktop-image-editor.png" alt="The picture editor, with the crop rectangle and the four transform corners">
<figcaption>The picture editor, with the crop rectangle and the four transform corners</figcaption>
</figure>

The **Edit picture** icon (§2.2) opens the picture at full resolution in
an editor popup. Three buttons on the left, **Cancel** and **Save** on
the right:

- **Rotate right** — turns the picture 90° clockwise. Click it several
  times in a row to turn it 180° or 270°; four clicks bring it back to
  where it started. Rotating never loses anything, so you can click it
  as often as you like before deciding.
- **Crop** — keeps only the area inside the dashed rectangle. Drag the
  four round handles in the middle of its edges to resize it first.
- **Transform** — straightens something photographed at an angle (a
  document, a painting, a building's front). Drag the four square corner
  handles onto the four corners of the area that should end up
  rectangular; the result is stretched to the size of the crop
  rectangle.

Each of these only shows you a **preview** first — nothing is changed
yet. Then:
- **Save** applies it for good, to the picture itself and to all its
  sizes (thumbnail included). The editor stays open, so you can chain
  several edits.
- **Cancel** throws the preview away and returns to the picture as it
  was (for Rotate, the whole series of clicks at once). With no preview
  showing, Cancel closes the editor.

While a preview is showing, Crop and Transform are disabled until you
Save or Cancel it (Rotate stays available during its own series of
clicks, but not during a Crop or Transform preview) — pending edits are
never stacked on top of each other. A saved crop or
transform can't be undone afterwards: the removed or reshaped part of
the picture is gone.

## 3. Desktop: Uploading Pictures and Videos

<figure>
<img src="images/desktop-gallery-publish.png" alt="Publish pictures popup">
<figcaption>Publish pictures popup</figcaption>
</figure>

Click **Publish pictures**, above the directory tree, to open this
popup. Drag pictures and short videos onto the striped area, or click
**browse** to pick them from a file dialog instead — photos and videos
are both accepted; there's a maximum video size an administrator sets for
the whole instance (§8.2).

Videos can be in almost any format: a phone's MP4 or MOV (including
iPhone "High Efficiency" HEVC), a camcorder's MTS or MPG, an old camera's
AVI, MKV, WebM… The video appears in the filmstrip right away, with its
first image as thumbnail. When it isn't in a format every browser can
play — or is larger than 1080p, faster than 30 images per second, or
interlaced — myPhotoDiary makes a playback copy in the background (H.264,
at most 1080p). Until it's ready, a browser that can't play the original
shows **Preparing video… It will play here as soon as it is ready** in
place of the video, and starts playing on its own once the copy exists;
no need to reload the page. A short video takes a few seconds; several
long ones are converted one after the other. Your original file is always
kept, unchanged (unless an administrator turned on compaction — §8.2),
and **Download** still gives you the original.

One checkbox decides where an uploaded file ends up:

- **Sort by date and create a new sequence** (checked by default), with
  a sequence name field next to it — each file's own capture date decides
  its `year/month` folder, and the files land in a new
  `year/month/sequence-name` sequence under it. Because the date is read
  per file, two pictures dropped in together can legitimately land in
  different months if the batch happens to straddle one (you then get
  one sequence with the same name in each month).
- Unchecked, the label turns into **Store photos in:** followed by the
  sequence currently selected in the directory tree (or **Root**) — every
  file goes straight there, with no date sorting and no new sequence.

**On a slow connection, photos are made smaller automatically before
they're sent**, so a batch doesn't take forever over a mobile hotspot or
a weak Wi-Fi. There's nothing to switch on: the browser measures how
fast your uploads actually go and, only when a photo would take longer
than a target set by an administrator (§8.2, 10 seconds by default),
scales it down just enough — never below 2400 pixels on its long side.
On a normal connection, nothing is changed. A few things to know:
- In case of slow network, the reduced photo **replaces** the original 
  on the server: it's what
  everyone sees, what gets backed up, and what the editor works on.
  Upload from a fast connection when you want to keep full resolution.
- Only JPEG photos are made smaller. PNG files are always sent as they
  are (videos have their own compression, see below). If your photo software exports PNG (common with raw
  developers), exporting JPEG at a high quality instead (90–95) gives
  much smaller files with no visible difference.
- The capture date and GPS location recorded by the camera are kept.
- The first photo or two of a batch may start at full size while the
  speed is still being measured; if the connection turns out to be slow,
  they're restarted in the smaller size after a few seconds.

**Videos are compressed the same way on a slow connection.** When a
video would take longer than the same target to upload, your browser
re-encodes it before sending it — **Compressing clip.mp4… 42%** shows
below the drop area while it works, then the upload continues as usual.
It first tries 1080p, then 720p if that's still too heavy; it never goes
below the lowest resolution an administrator chose (§8.2, 720p by
default), even if the upload then takes longer. Good to know:
- As with photos, the compressed video **replaces** the original on the
  server. Upload from a fast connection when you want to keep the full
  quality.
- The date and place the camera recorded are kept.
- The video is sent unchanged when compressing wouldn't make it clearly
  smaller (often the case for iPhone/iPad "High Efficiency" videos, which
  are already compact), when it's an HDR video, when it lasts more than
  15 minutes, or when your browser can't compress it (an older browser,
  or a format it can't read).
- **A video above the maximum video size** (§8.2) is compressed whatever
  the connection speed, aiming just under that size. A video too long to
  fit even at the lowest resolution (roughly 12 MB per minute at 720p,
  so about 1 min 50 s with the default 20 MB limit) is refused at once,
  without compressing or sending anything, with a message giving its
  estimated size; the other files carry on.
- Compressing takes a while on a phone and works one video at a time;
  keep the page open meanwhile.

Close the popup with the **✕** in its top-right corner once you're done.
Uploaded files appear in the gallery straight away, and the directory
tree expands on its own to show wherever they actually landed — worth
checking if "Sort by date" was on and you're not sure which month a
picture's own camera stamped it with.

> _For importing everything already sitting in a whole external folder
> at once (e.g. emptying a memory card), rather than a few files by
> hand, see "Batch publish" in §8.3 instead — a separate feature, for a
> different scale of import._

## 4. Desktop: Tags

A **tag** is a free-form label you attach to a sequence or a picture —
a subject, a place, a person, a theme, anything you like — independent
of where it happens to sit in the `year/month/sequence` tree. The
`year/month/sequence` hierarchy answers "when and in which trip was
this taken"; tags answer "what's actually in it", and the same tag can
apply to pictures scattered across many unrelated sequences and dates.

What they're good for is mainly **finding things again later**: search
by tag (§5) to pull up every picture and sequence tagged e.g. "dog" or
"wedding", regardless of when or where they were taken, without having
to remember or browse to the right folder. Tags can also be organized
into a parent/child tree (e.g. 
"Fauna" → "Dog"/"Cat") — tagging something with a specific child tag
also tags it with every ancestor automatically, so searching the broad
parent tag ("Fauna") still finds it, without having to tag
everything twice at both levels.

Assigning tags to a picture or a sequence — including creating a
brand-new tag on the spot — is covered together with comments in §2.3,
right where those fields actually live. Managing the tag tree itself
(creating, deleting, and reorganizing tags by drag-and-drop) is covered
in §8.4, Admin → Tags.

<figure>
<img src="images/desktop-image-tags.png" alt="Assigning tags to a picture, from its comment popup">
<figcaption>Assigning tags to a picture, from its comment popup</figcaption>
</figure>

## 5. Desktop: Search Screen

<figure>
<img src="images/desktop-search.png" alt="Search screen">
<figcaption>Search screen</figcaption>
</figure>

Filters live in the sidebar; results are browsed with the exact same
viewer and filmstrip as the Gallery screen (§2) — Search doesn't have a
separate results grid of its own.

- **Search text** — matches a sequence's own name, its comment, or the
  current picture's comment. At least 4 characters; anything shorter is
  ignored entirely.
- **Tags** — the same multi-select as a sequence's or a picture's own
  tags (§2.3); Ctrl/Cmd-click to pick more than one.
- **Minimum rating** — click a star to require at least that rating;
  click the same star again to go back to "any rating".
- **Since / Till** — a capture-date range, using your browser's own
  native date picker.
- **Type** — *All* (default), *Photos* or *Videos*: only photos, or only
  videos. On its own, *Videos* lists every video you can see.
- **Group** — *All groups* (default), *public*, then each other group you
  belong to (an administrator sees every group): only the pictures of
  sequences in that group (a sequence's group is set in its own panel,
  §2.3; groups and roles are explained in §8.1). On its own, it lists
  every picture of that group. Search never shows pictures from groups
  you don't belong to, whichever value is chosen.

How the filters combine: **Search text** and **Tags** are alternatives
to each other — a picture matches if *either* one matches, not only if
both do. **Minimum rating**, the date range, **Type** and **Group** then
narrow that result further, on top of the text/tags match: *Videos* with
the text "Camargue" gives the Camargue videos only. Leave every filter empty and
nothing is searched at all.

Result order: with a **Since** date, results are listed oldest first,
the same way as in the Gallery, reading forward from that date. Without
one, the most recent pictures come first. Pictures without a capture date
always come last. The mobile Search screen and shared search results use
the same order.

Above the picture, the match count ("3 matches" in the screenshot above)
shows how many pictures the current filters found. The viewer itself
works like the Gallery screen (§2.2), with its own set of buttons in the
control bar, from left to right:
<table>
<tr>
<td align="center" width="64"><img src="images/icons/directory-link.svg" width="48" alt="Go to this sequence in Gallery"></td>
<td><b>Go to this sequence in Gallery</b> — jumps straight into normal browsing, at that exact picture, in its real place in the directory tree.</td>
</tr>
<tr>
<td align="center" width="64"><img src="images/icons/sequence-link.svg" width="48" alt="Search result link"></td>
<td><b>Search result link</b> — same icon as the Gallery's sequence link: copies a link to <i>the whole search result</i>. See §6.</td>
</tr>
<tr>
<td align="center" width="64"><img src="images/icons/picture-link.svg" width="48" alt="Picture link"></td>
<td><b>Picture link</b> — copies a link to the picture currently displayed. See §6.</td>
</tr>
<tr>
<td align="center" width="64"><img src="images/icons/play.png" width="48" alt="Play"></td>
<td><b>Play</b> (in the middle) — starts a slideshow through the search result, as in the Gallery (§2.2).</td>
</tr>
<tr>
<td align="center" width="64"><img src="images/icons/hd.svg" width="48" alt="HD"></td>
<td><b>HD</b> — shows the pictures at full resolution until clicked again, as in the Gallery (§2.2). Not shown for a video.</td>
</tr>
<tr>
<td align="center" width="64"><img src="images/icons/full-screen.png" width="48" alt="Full-screen"></td>
<td><b>Full-screen</b> — expands the picture to fill the whole browser window; the same button exits full-screen again.</td>
</tr>
<tr>
<td align="center" width="64"><img src="images/icons/left.png" width="48" alt="Previous"> <img src="images/icons/right.png" width="48" alt="Next"></td>
<td><b>Previous / Next</b> (left/right edges of the picture) — previous/next picture of the search result, same as the ← and → arrow keys (§2.4).</td>
</tr>
</table>

The Comment button, the picture editor, and Delete are on the Gallery
screen only (§2.2).

Two buttons below the filters download original pictures straight to a
folder you choose:
- **Download original pictures** — every picture currently matching the
  filters, not only the ones already scrolled past in the filmstrip.
- **Download current original** — just the picture currently displayed.

Both need a Chromium-based browser (Chrome or Edge) and a secure
context (HTTPS, or `localhost`) — the underlying browser feature that
lets a web page save straight into a folder you pick isn't available
anywhere else. On another browser, the buttons show an error instead of
silently doing nothing.

## 6. Desktop: Sharing a Picture, a Sequence or a Search Result

The share buttons are at the left of the control bar (hover the top
edge of the picture, §2.2):
- on the **Gallery** screen, the **first** one copies a link to the
  *whole sequence* the current picture belongs to;
- on the **Search** screen (§5), the same icon copies a link to *the
  whole search result* instead;
- on both, the chain-link icon copies a link to *just the picture
  currently displayed*.

Paste either link anywhere (an email, a message) and send it to anyone —
they don't need a myPhotoDiary account, or even to be one of this
instance's own users. In messaging apps such as WhatsApp, the link shows
a preview card with the picture itself (the first picture, for a
sequence link) rather than a generic icon.

<figure>
<img src="images/desktop-shared-image.png" alt="What a single-picture link shows">
<figcaption>What a single-picture link shows</figcaption>
</figure>

A **picture link** opens to exactly that one picture: the same banner as
the rest of the app, but no tabs, no sidebar, and no filmstrip — there's
nothing else to browse to.

<figure>
<img src="images/desktop-shared-sequence.png" alt="What a sequence link shows">
<figcaption>What a sequence link shows</figcaption>
</figure>

A **sequence link** instead opens the whole sequence, with its own
filmstrip and Previous/Next arrows — browsable just like the Gallery
screen (§2.1), minus the directory tree around it.

A **search result link** opens the same way, with the pictures of the
search result instead of one sequence's. A few things to know about it:
- **It's a snapshot.** The link shows the pictures your search found at
  the moment you created it, in the same order. A picture added later
  that would match the same search doesn't appear; a picture deleted
  since simply disappears from it. If every picture has been deleted,
  the link says so.
- **It holds at most 50 pictures** (an administrator can change this
  number, §8.2). For a larger result, the first 50 are shared and a
  yellow warning tells you how many of how many went out — refine the
  search if you want to share a precise selection.
- Each picture's post-it shows *its own* sequence's comment, since the
  pictures of a search result usually come from different sequences.

Either way, the recipient gets a **read-only** viewer: hovering the
picture still reveals Play and Full-screen (§2.2), and the post-it
comment (§2.3) still shows and can still be hovered or pinned open —
but there's no share, edit, or delete icon, and clicking the post-it
doesn't open anything to edit.

A few things worth knowing before sending a link:
- It stays valid for **30 days** from the moment you copy it, then
  simply stops working — the same "This link is invalid or has
  expired." message shows for a mistyped link, an expired one, and one
  whose picture or sequence has since been deleted, so there's no way
  to tell those apart from the recipient's side.
- There's no way to revoke a link early once it's been sent, short of
  deleting the picture or sequence itself — if you shared the wrong
  thing, treat the link as compromised for the rest of its 30 days.
- **Videos are shared only if an Admin allows it** (Admin → Configure →
  *Allow sharing videos by link*, off by default — §11). While it's off,
  the picture-link button doesn't appear on a video, and sequence and
  search result links leave videos out. While it's on, a video gets a
  link like a picture, appears in shared sequences and search results,
  and plays in the recipient's browser, streamed from your server.
  Turning the setting off again also stops the videos of links already
  sent (their pictures keep working).

## 7. Desktop: Sequence Geolocation

<figure>
<img src="images/desktop-sequence-geolocation.png" alt="The sequence geolocation map, with the sequence's pin">
<figcaption>The sequence geolocation map, with the sequence's pin</figcaption>
</figure>

Click **Sequence geolocation**, above the directory tree, to place the
current sequence on a map (an OpenStreetMap map — nothing to configure,
no account needed):

- The **large pin** is the sequence's own location. **Drag it** to where
  the sequence was taken; the new position is saved as soon as you drop
  it, and its coordinates are shown under the map.
- **Small blue dots** are the pictures and videos of this sequence that
  carry a GPS position recorded by the camera or phone. They're only there to guide
  you — they can't be moved, and pictures without GPS simply have no dot.
- Where the pin starts: at the sequence's saved location if it has one;
  otherwise at the average position of those GPS dots; otherwise at your
  default map position (§8.2).

Nothing is saved just by opening the map — only dragging the pin saves a
location. Close the popup with the **✕** in its top-right corner.

## 8. Desktop: Admin Screen

The **Admin** tab isn't only for Admins: an Admin sees all five
sub-tabs below; a Writer sees a single, reduced Configure tab — just
their own personal settings (§8.2, §13), nothing else. Reader and Lower
don't see the Admin tab at all.

### 8.1 Users

<figure>
<img src="images/desktop-admin-users.png" alt="Users tab">
<figcaption>Users tab</figcaption>
</figure>

The user table: username, long name, creation date, primary group, and
primary role. **New user** opens the same form as **Edit** below, with
two extra fields — Username, and a Primary group (defaults to `public`
if left blank).

<figure>
<img src="images/desktop-admin-user-edit.png" alt="Editing a user">
<figcaption>Editing a user</figcaption>
</figure>

**Edit** changes a user's long name, primary role, and optionally their
password — leave the password field blank to keep the current one.
**Delete** removes the account itself; it never touches any picture or
sequence, which belong to a group, not to a particular user.

<figure>
<img src="images/desktop-admin-users-roles.png" alt="Managing a user's role assignments">
<figcaption>Managing a user's role assignments</figcaption>
</figure>

**Roles** opens a per-user panel of **group / role** pairs. A user can
hold a different role in more than one group at once, and exactly one of
those assignments is marked **primary** — their default role, and the
one that decides whether they're treated as a global Admin (see below).
Type a group name and pick a role to add another assignment — a group
name that doesn't exist yet is simply created. A non-primary row can be
removed with its own button; the primary one can't be removed directly
(change it, or make a different row primary first).

> **About groups**: by default, every user and every picture sequence
> belongs to the same single group, `public` — and we recommend leaving
> it that way unless you have a specific reason not to; it's the
> simplest setup and needs no thought from anyone. Groups are a more
> advanced topic: they let you segment your audience, restricting a
> subset of users to a subset of sequences. For example, you could
> create a separate group for a one-off event like a wedding, and admit
> a wider circle of people to view and contribute pictures to *that*
> group specifically, without giving them access to the rest of your
> collection. Typing a group name that doesn't exist yet here, in a
> user's role assignments (or as a new user's primary group), creates it
> on the spot; a sequence's own **Group** field (§2.3) then lists it, but
> only offers groups that already exist.

What each role allows, within the group it's assigned to:
- **Admin** — full control: publish, edit, delete, reassign, manage
  everything in that group.
- **Writer** — can publish (including into a brand-new sequence) and
  edit existing pictures and sequences (comment, tag, rate, and the
  picture editor's rotate/crop/transform), but can't delete a picture or
  a sequence.
- **Reader** and **Lower** — read-only browsing; the two currently
  behave identically.

One thing worth knowing when assigning roles: Admin only grants full
access **everywhere** when it's the account's **primary** role. An Admin
role assigned to a group that isn't that user's primary one only grants
full control within that one group, same as any other role would.

### 8.2 Configure

<figure>
<img src="images/desktop-admin-configuration.png" alt="Configure tab">
<figcaption>Configure tab</figcaption>
</figure>

Two independent forms:
- **User settings** — slideshow delay (§2.2), default map position for
  a sequence with no location of its own (§7), how long the post-it
  comment stays visible after you stop hovering it (§2), and the
  **Presentation (desktop)** — the look of the desktop screens:
  - *Dark Gallery* — the original dark look (default);
  - *Bright Gallery* — light backgrounds and dark text;
  - *Titanium Gallery* — medium grey with dark text and satin metal buttons;
  - *Green Wilderness Gallery* — deep forest greens;
  - *Old Rose Gallery* — soft dusty pink with dark plum text;
  - *Deep Blue Gallery* — deep night navy;
  - *Lagoon Gallery* — turquoise with dark teal text.

  and **Online capture (mobile)** — off by default. When ticked, the
  mobile menu also shows **Camera** and **Film** (§9.3, §11); when not,
  only **Publish** is offered for adding pictures from a phone.

  The presentation changes as soon as you save your own settings, and is
  kept on your account, so you get it on any computer you sign in from;
  the sign-in screen shows the one last used in that browser. The film
  strip, post-its and stars look the same in every presentation, and the
  mobile screens keep their own look.

  Each of these settings is for one user at a time. An Admin gets a picker to choose which user (defaulting to
  themselves); a Writer only ever sees and edits their own, with no
  picker at all (§13).
- **App-wide settings** — for the whole instance, Admin-only (a Writer
  doesn't see this box at all):
  - **Maximum video size (MB)** — larger videos are refused at upload.
  - **Target average upload time per photo or video (seconds)** — how
    long an upload is allowed to take before photos are automatically
    made smaller and videos compressed on a slow connection (§3). A lower
    value means faster uploads on slow networks but smaller stored files;
    a higher value keeps more quality. 10 seconds by default.
  - **Lowest resolution for videos compressed before upload** — 720p
    (default) or 1080p: a compressed video never goes below it (§3).
    1080p keeps more detail but makes uploads on a slow connection longer.
  - **Maximum pictures in a shared search result** — above it, only the
    first ones are shared, with a warning to the person sharing (§6).
    50 by default.
  - **Allow sharing videos by link** — off by default. When ticked,
    videos can be shared like pictures (§6). A shared video is streamed
    from your server (its playback copy when it has one, otherwise the
    original) to anyone who has the link for its 30 days — think of your
    bandwidth before turning it on.
  - **Compact original videos in old or heavy formats** — off by
    default. When ticked, an original video in an old or very large
    format (ProRes, DV from a MiniDV camcorder, MJPEG AVI from an old
    compact camera, MPEG-2 from a DVD camcorder…) is re-encoded in the
    background to the modern HEVC format, after its playback copy — often
    5 to 20 times smaller, with no visible loss, and the backup shrinks
    accordingly. **This is permanent**: the original file is replaced
    (an `.avi` becomes an `.mp4`) and the old one can't be recovered, even
    from the next backup. Phone videos (HEVC, H.264) and HDR videos are
    never touched. Turning it on also covers videos already stored, the
    next time their sequence is indexed.
  - When videos are waiting to be converted, or a conversion failed, a
    line below says how many. A failed one is tried again the next time
    its sequence is indexed (Admin → Index management).

Under these two boxes, a line shows the **version of myPhotoDiary
running on the server** — useful to check that an upgrade really took
effect.

### 8.3 Index management

<figure>
<img src="images/desktop-admin-index-mgt.png" alt="Index management tab">
<figcaption>Index management tab</figcaption>
</figure>

Three independent tools, stacked top to bottom:

- **The directory table** — every sequence, with checkboxes for
  **Index** (scan disk and sync the database with what's actually
  there — offered wherever the folder has at least one file on disk),
  **Reset index** (remove from the database only, files on disk are
  left untouched — offered only once a sequence is already indexed),
  and **Delete** (remove from the database *and* permanently delete the
  files). Tick as many boxes across as many rows as needed, then
  **Check and execute indexing tasks** — it asks for confirmation first,
  then runs every deletion, then every reset, then every (re)index, in
  that order. Indexing also picks up videos copied straight onto the
  server's disk, in any format ffmpeg can read (a playback copy is made
  in the background when needed, as for an upload — §3); only files that
  aren't readable videos are skipped. Videos already in a sequence are
  always kept, and indexing repairs them: a missing or failed playback
  copy is made again.
- **New directory** — creates an empty sequence at the given
  `year/month/sequence` path, both in the database and as a real folder
  on disk, ready to receive pictures.
- **Batch publish** — imports everything already sitting in an external
  staging folder on the server (e.g. a mounted memory card), sorted by
  EXIF date exactly like a normal publish (§3), with each picture's own
  folder name becoming its sequence name. Files are copied: the staging
  folder is left untouched, and running it again on the same folder
  doesn't duplicate anything. Files and folders whose name starts with a
  dot are ignored. The month field next to it is only a fallback, used
  solely for a file with no EXIF or WhatsApp-style date of its own — it
  never changes a picture's real date. This needs the server's staging
  location configured first — see the Installation Guide.

  **Old photos scanned years later** have no usable date of their own
  (their EXIF and file dates are the scanning date). Sort them by hand
  into `year/month/sequence` folders in the staging folder — for example
  `1975/07/Wedding/scan001.jpg` — and tick **"Use the folders' dates
  instead of the photos' own"**: each picture then takes the year and
  month of its folder (stored as the last day of that month, since the
  day isn't known) and lands in that same `year/month/sequence` in the
  tree. Any file not placed exactly that way is listed as a failure and
  not imported. The month field doesn't apply in this mode.

### 8.4 Tags

<figure>
<img src="images/desktop-admin-tags-mgt.png" alt="Tags tab">
<figcaption>Tags tab</figcaption>
</figure>

The full tag tree (§2.3 covers assigning tags to a picture or a sequence —
this tab manages the tags themselves):
- **New tag**, at the top, creates a new top-level tag.
- **+ tag**, next to any tag, opens a small inline form to add a *child*
  tag under it.
- **delete** removes a tag; any children it had move up to become
  children of its own parent instead (or top-level tags, if it had
  none) — nothing is ever deleted in cascade.
- **Drag and drop** a tag onto another one to make it that tag's child;
  drop it onto the black background instead to detach it back to the
  top level.

### 8.5 Backup

<figure>
<img src="images/desktop-admin-backup.png" alt="Backup tab">
<figcaption>Backup tab</figcaption>
</figure>

Admin-only — a Writer doesn't see this tab at all, even in their reduced
Admin screen (§8.2). Two independent halves, shown top to bottom, both
read-mostly: this screen reports on backups, it doesn't restore them (see
below for why).

A status line at the top reads either "backup target mounted and ready"
or a warning that it isn't — the second is entirely normal on an instance
where an administrator hasn't set up a backup destination yet; nothing
else on this tab does anything useful until that's done (see the
Installation Guide's own Backup and Restore chapter for setting one up).
On an instance that uses a marker file on the backup destination (always
the case with the Docker image), the warning can instead say that this
marker file is missing: the destination isn't mounted, or the file
hasn't been created on it yet.

- **Database** — a table of nightly snapshots (timestamp and size), taken
  automatically in the background. **Back up now** triggers an extra one
  immediately, useful right before a risky change; the table refreshes
  once it finishes, with a success or failure message shown underneath
  the button either way.
- **Original photos and videos** — a read-only summary of the most recent
  run of the separate, daily image-tree backup: when it last ran, whether
  it succeeded, and its size (or the failure message, if it didn't).
  There's no button here — this half runs on its own fixed daily schedule
  on the server, independent of this screen, and thumbnails/derivatives
  are deliberately left out of it (they're regenerated automatically by
  re-indexing, §8.3).

**Restoring is a server administrator's job, not a click on this
screen** — on purpose: an accidental one-click restore could silently
overwrite months of real pictures or the entire user database with an
old snapshot. It's done from a terminal on the server itself, with a
dry-run shown by default before anything is actually overwritten — see
the Installation Guide's **Backup and Restore** chapter for the exact
commands, including how to rehearse a restore safely against a scratch
copy first, without touching your real data at all.

## 9. Mobile: Getting Around

### 9.1 The four corner buttons

This is the **mobile home screen** — an empty screen is shown here, as the first time you connect to the application. We recommend to upload a welcome image (§3) into the **home screen** with a welcome comment.

<figure>
<img src="images/mobile-empty-gallery.jpg" alt="The mobile home screen, with no picture loaded so all four corner buttons show clearly" width="400">
<figcaption>The mobile home screen, with no picture loaded so all four corner buttons show clearly</figcaption>
</figure>

You can see the
four corner buttons stand out clearly against a
plain background. They're visible by default as soon as you sign in, and
double-tapping the picture hides and reveals them again from there
(§10):

- **Menu** (top-left) — opens the hamburger menu (§9.3).
- **Quit** (top-right) — signs out.
- **Go** (bottom-left) — opens the navigation panel (§9.2).
- **Comment** (bottom-right) — shows or hides the post-it note over the
  picture; tapping into the note itself to actually edit a comment
  works the same as on desktop (§2.3, §10).
- **Share** (bottom-center) — shares the current picture or sequence
  (§9.4).


### 9.2 The "Go" navigation panel

Tapping **Go** slides in a single-level browser: the current path
(e.g. "2025/11/…") heads the list, followed by everything directly
inside it. Tap an entry to go into it:
- If it's a level with pictures of its own (a real sequence, "Var
  central" above), it becomes the current sequence right away — the
  picture behind the panel updates immediately, even while the panel
  stays open.
- If it's just an intermediate level with no pictures of its own (a
  bare year or month), the list simply refreshes in place to show
  what's one level deeper — it doesn't close on you with nothing to
  show.

<figure>
<table>
<tr>
<td align="center" width="220"><img src="images/mobile-go-menue0.jpg" alt="The Go panel at the top level" width="200"></td>
<td align="center" width="30">➜</td>
<td align="center" width="220"><img src="images/mobile-go-menu1.jpg" alt="Drilled down to a month with one sequence in it" width="200"></td>
<td align="center" width="30">➜</td>
<td align="center" width="220"><img src="images/mobile-go-menu2.jpg" alt="Inside that sequence itself — the picture updates behind the panel" width="200"></td>
</tr>
<tr>
<td align="center" width="220">Top level</td>
<td width="30"></td>
<td align="center" width="220">A month, one level down</td>
<td width="30"></td>
<td align="center" width="220">Inside a sequence — the picture behind updates</td>
</tr>
</table>
<figcaption>Navigating through the Go panel</figcaption>
</figure>

**Back** goes up one level (disabled at the very top). The panel never
closes itself just because you selected something — browse through
several sequences in a row without having to reopen Go each time. To
actually get back to looking at the picture, double-tap it or swipe
it (§10) — the same gesture that hides/reveals the corner buttons
elsewhere also closes whichever panel is open.

### 9.3 The hamburger menu

<figure>
<img src="images/mobile-main-menu.jpg" alt="The hamburger menu" width="300">
<figcaption>The hamburger menu</figcaption>
</figure>

Tapping **Menu** instead slides in four entries, or six when the
**Online capture** user setting is on (§8.2, Admin → Configure):
- **Home** — closes the menu and returns to the home screen (also gets
  you out of any full-screen page below, if one is open).
- **Go** — switches straight to the navigation panel above (§9.2).
- **Search** — the mobile search form (§12).
- **Camera** / **Film** — launch the device's camera directly, for a
  photo or a video respectively (§11). Only shown with **Online
  capture** on.
- **Publish** — the same picture/video upload flow as Go's own
  destination picker feeds into (§11).

There's no "Quit" entry here — it would only duplicate the header's own
Quit button, which stays reachable regardless of which panel is open.

### 9.4 Sharing

Tapping **Share** button in the bottom control bar opens a small popup 
with two choices: **Share current
image** or **Share current sequence**. Either one creates the same kind
of 30-day link as on desktop (§6) and hands it straight to your phone's
own share sheet — pick WhatsApp, Messages, email, or any other app from
there. On a browser that has no share sheet, the link is copied to the
clipboard instead, and a "Link copied!" message confirms it. Unless an
Admin has allowed video sharing (§6), **Share current image** is
disabled while a video is showing.

While you're browsing a **search result** (§12), the second choice
becomes **Share search result**: it shares the whole result, with the
same rules as on desktop (§6) — a snapshot of at most 50 pictures. When
the result was larger, the popup stays open after sharing and shows a
warning with how many pictures were actually shared.

While you're browsing a sequence, a third choice, **Share starred
pictures**, shares only the pictures of the current sequence rated at
least one star. It works like a shared search result: a
snapshot of at most 50 pictures, valid 30 days, with the same warning
when the sequence has more starred pictures than that. It's disabled
when no picture of the sequence has a star, and isn't offered while
browsing a search result.

<figure>
<img src="images/mobile-share.jpg" alt="The Share popup" width="400">
<figcaption>The Share popup</figcaption>
</figure>

## 10. Mobile: Viewing Pictures

### 10.1 Single-picture view

<figure>
<img src="images/mobile-gallery.jpg" alt="Single-picture view, a landscape picture letterboxed to fit the screen" width="400">
<figcaption>Single-picture view, a landscape picture letterboxed to fit the screen</figcaption>
</figure>

The normal way of looking at one picture at a time — what the app opens
to after selecting a sequence from Go (§9.2):
- **Swipe left** — next picture in the sequence. **Swipe right** —
  previous. There's no on-screen arrow for either, just the gesture.
- **Double-tap** the picture — reveals or hides the four corner buttons
  (§9.1); the same gesture also closes an open Go or Menu panel first,
  if one was left open (§9.2).
- **Pinch in** (spread two fingers) — zooms into the picture, up to
  twice its size, also in landscape/full-screen. Only the picture is
  magnified: the corner buttons stay where they are. While zoomed in,
  **drag with one finger** to move around the picture. Once the picture
  can't move any further left, the next **swipe left** shows the next
  picture, at normal size (and likewise to the right for the previous
  one). If the zoomed picture is still narrower than the screen, there's
  nothing to move sideways, so a swipe changes picture straight away.
  Zoom resets when you change picture or turn the phone. Videos can't be
  zoomed.
- **Pinch out** — zooms back out; at normal size, switches to the mosaic
  view below.
- Turning the phone to **landscape**, then tapping anywhere once, goes
  full-screen automatically — it reclaims the space the phone's own
  address bar/toolbar would otherwise eat out of an already-short
  landscape view. Turning back to portrait exits full-screen by itself,
  no tap needed. **Android only** — deliberately not attempted on an
  iPhone or iPad, where real-device testing found the same trick
  unreliable.

### 10.2 Mosaic (thumbnail grid) view

<figure>
<img src="images/mobile-gallery-mosaic.jpg" alt="Mosaic view, the whole sequence as a grid of thumbnails" width="400">
<figcaption>Mosaic view, the whole sequence as a grid of thumbnails</figcaption>
</figure>

Pinching out from the single-picture view switches to this grid of
every thumbnail in the current sequence, with the current picture
outlined in white. A small star sits in the upper left corner of every
thumbnail: filled when the picture is rated at least one star, an
outline when it has none:
- **Tap the star** (filled or outline) to rate that picture: a popup
  opens with the four stars. Tap a star to give that many, or **No
  star** to remove the rating; it's saved at once and the popup closes.
  The picture also becomes the current one. You need the right to edit
  pictures in that sequence's group.
- **Tap** a thumbnail to make it the current picture — the white
  outline moves to it, without leaving the mosaic.
- **Swipe left/right** — moves between *pages* of thumbnails, not
  individual pictures. How many rows fit on a page adjusts itself to
  however much vertical space is actually available, so turning the
  phone to portrait fits more rows than landscape does, on the same
  sequence.
- **Double-tap** — same as the single-picture view, reveals or hides
  the four corner buttons.
- **Pinch in** — back to the single-picture view, on whichever picture
  the white outline was last on.

### 10.3 The post-it comment

<figure>
<img src="images/mobile-postit.jpg" alt="The post-it, showing both comments" width="400">
<figcaption>The post-it, showing both comments</figcaption>
</figure>

Tapping **Comment** (§9.1) shows the same two-part post-it as desktop
(§2.3) — the sequence's own comment above the divider, the current
picture's comment below — and it hides itself again on its own after
10 seconds if you don't touch it. Tapping either half opens it for
editing right away, closing the post-it in the process:

<figure>
<img src="images/mobile-sequence-comment.jpg" alt="Editing a sequence's comment on mobile" width="400">
<figcaption>Editing a sequence's comment on mobile</figcaption>
</figure>
<figure>
<img src="images/mobile-picture-comment.jpg" alt="Editing a picture's comment and rating on mobile" width="400">
<figcaption>Editing a picture's comment and rating on mobile</figcaption>
</figure>

Both forms are deliberately reduced from their desktop equivalents
(§2.3): no group, tags, rename, or capture date here — the sequence
form is comment only, the picture form adds just a star **Rating** on
top of its own comment. Unlike desktop's save-as-you-go fields, both
mobile forms only save once you tap **Save**.

## 11. Mobile: Publishing, Camera and Filming

The hamburger menu's (§9.3) Publish entry, and Camera and Film when the **Online capture** setting is on (§8.2), are used to publish new content as the desktop's Publish popup (§3). 

1. They share the same single checkbox, **Sort by date and create a new
   sequence**, with a sequence name field below it:

    - Checked, a new sequence is created in the navigation tree under the
      year and month recorded by the camera for each picture:

      **year/month/\<sequence name\>**

      If the selected pictures were taken in different months or years,
      one sequence with the same name is created at each of those dates.

    - Unchecked, the label turns into **Store photos in:** followed by
      the sequence you were visiting before opening the form (or
      **Root**), and every picture is stored there.

1. Then tap **Select pictures** to open the device's own
file/gallery picker, exactly like Publish pictures on desktop: pick one
or several pictures and videos at once from wherever they already are
on the device.

1. Then click the **Upload** button which actually
sends the selected image files. On a slow mobile connection, photos are
made smaller and videos compressed automatically before being sent,
exactly as on desktop — see §3 for how it works and what it means for the
stored file. While a video is compressed, the button shows **Compressing
… %**; keep the screen on and the page open.

   If some files are refused (for example a damaged video, one above the
   maximum video size, or a name already used in that sequence), the
   others are still published. The refused ones stay selected, each
   listed with the reason; tapping **Upload** again only sends those.

<figure>
<img src="images/mobile-publish.jpg" alt="Publish, with the device's own file/gallery picker" width="400">
<figcaption>Publish, with the device's own file/gallery picker</figcaption>
</figure>

> We definitely recommend to use the Publish button as described above. 
> The two "experimental" options below directly 
> publish the output of the camera. It is more sensitive to network 
> failures and you cannot select the pictures you publish.
> There is one advantage to publish when you shot from the camera : 
> it usually keeps the image metadata which may be otherwise altered 
> by the smartphone software.

**Camera** — tap **Take a picture** to launch the device's own camera
app directly, shot and Publish **one picture at a time**. This entry
is photos only; there's no way to record a video from here (see Film,
next).

<figure>
<img src="images/mobile-snapshot.jpeg" alt="Camera, launching the device's own camera app" width="400">
<figcaption>Camera, launching the device's own camera app</figcaption>
</figure>


**Film** — the video equivalent of Camera: tap **Record a video** to
launch the device's own camera app directly in video-recording mode and
shoot one video at a time, in whatever format the phone records (an
iPhone's HEVC included — a playback copy is made when needed, see §3).
The maximum video size applies (§8.2): at phone quality, 20 MB is less
than a minute of video.

<figure>
<img src="images/mobile-video.jpeg" alt="Film, launching the device's own camera app in video mode" width="400">
<figcaption>Film, launching the device's own camera app in video mode</figcaption>
</figure>


### 11.1 Sharing from another app to myPhotoDiary

On an **Android** phone, myPhotoDiary can receive pictures and videos
shared from another app — WhatsApp, the phone's gallery, Google Photos,
and so on — just as WhatsApp receives them from myPhotoDiary.

**One-time setup**: install myPhotoDiary on the home screen. Open it in
**Chrome**, **Edge** or **Samsung Internet**, then use the browser menu's
**Add to Home screen** / **Install app**. myPhotoDiary then appears in
the phone's share sheet. If you installed it before this feature
existed, remove it from the home screen and install it again.

Make sure it's really installed, not just a shortcut: an installed app
is called **myPhotoDiary** (you aren't asked for a name), shows up in the
phone's app list, and opens without the browser's address bar. If the
phone asked you to type a name, it created a simple shortcut, which never
appears in the share sheet — remove it and choose **Install app**
instead.

**Sharing**: in the other app, select one or several pictures or videos,
tap **Share** and pick **myPhotoDiary**. The **Publish shared files**
page opens (after signing in, if needed) with the received files. Choose
where they go, then tap **Upload**. **Home** cancels and discards the
received files.

- **Sort by date and create a new sequence**: type a sequence name. Each
  file is stored under the year and month of its own date, exactly like
  Publish with this option checked: two files taken in different months
  end up in two sequences with the same name.
- **Add to an existing sequence**: every file goes into the folder you
  choose, and keeps its own date. **Recent** lists the sequence open in
  **Go** and the last sequences this phone published into — one tap
  chooses one. Otherwise, under **Browse**, tap a year, a month, a
  sequence to open it, then **Choose this folder**. Any folder except the
  root can be chosen, including a year or a month. **✕** next to the
  chosen folder lets you choose another one.

The phone remembers which of the two options you used last time.

Things to know:

- **Not available on iPhone or iPad**: Apple doesn't let a web app
  receive shared files. Save the picture to your Photos or Files first,
  then use Publish.
- **Dates**: WhatsApp removes the date recorded by the camera from the
  photos it sends. Such a photo is filed by the date in its file name
  (`IMG-20250310-WA0001.jpg` → March 2025) when there is one, otherwise
  by the file's own date, which is often the day it was shared. Check
  where it landed, and move it if needed (Rename / Move, §2).
- **Location**: shared photos rarely keep their GPS position (WhatsApp and
  Android remove it).
- **Videos**: the same rules as Publish apply, up to the maximum size set
  by your administrator. A video is filed by the date the camera recorded
  inside it, and placed on the map with its recorded location, when the
  shared file still has them (phone galleries usually keep them if their
  "keep date and location when sharing" option is on; WhatsApp doesn't).
  Otherwise it's filed by the file's date, often the day it was shared —
  move it if needed (Rename / Move, §2).
- **A file is refused**: the others are still published, and the refused
  ones stay on the page with the reason (see Upload above).
- **Nothing happens, or an error page, after choosing myPhotoDiary in the
  share sheet**: open myPhotoDiary once from its home-screen icon (this
  happens after the browser's data for the site has been cleared), then
  share again.
- Publishing needs the Writer or Admin role, as for Publish.

## 12. Mobile: Searching

<figure>
<img src="images/mobile-search.jpg" alt="The mobile search form" width="400">
<figcaption>The mobile search form</figcaption>
</figure>

Reached from the hamburger menu's **Search** entry (§9.3), this is a
dedicated full-screen form with the same filters as the desktop Search
screen (§5) — free text, tags, minimum rating, a date range, the type
(photos or videos) and the group — and the same rules about how they
combine: text and tags act as alternatives to each other, rating, dates,
type and group narrow the result further, and a text search still
needs at least 4 characters to count. Tapping **Search** with every
filter left empty briefly shows a reminder to fill something in,
rather than running an unfiltered search over the whole collection.

Unlike desktop, there's no results grid of its own here: tapping
**Search** fetches every matching picture up front, then hands them
over to the normal home screen (§10) to browse — single-picture or
mosaic view, whichever was last used, with swipe/pinch/double-tap all
working exactly the same as on any other sequence.

One difference from browsing normally: while looking at a search
result, tapping **Go** (§9.2) doesn't reopen wherever you were browsing
before the search — it jumps straight to *that exact picture's own
sequence* in the navigation tree instead, dropping the search result in
the process. It's the fastest way to go from "found it" to "now show me
the rest of that trip".

## 13. Account Settings

There's no mobile equivalent of the Admin screen at all. To change your
own personal settings (slideshow delay, default map position, post-it
fade delay, online capture) — or to do anything administrative at all (users, groups,
roles, tags, index management) — sign in from a desktop browser instead
and see §8. Your own settings specifically live under §8.2, Configure,
reachable by any signed-in role, not just Admin.

## 14. Tips


> **Welcome photo**: the Gallery opens on the photo stored in the
> **Root** folder of the directory tree. A new installation comes with a
> default one, `welcome.jpg` (screenshot in §1). Give it a comment with a welcome message
> (§2.3), or replace it with a photo or video of your own:
> 1. In the Gallery, select **Root** in the directory tree.
> 2. Click **Publish pictures**, untick "Sort by date and create a new
>    sequence" (the destination then reads **Store photos in: Root**),
>    and drop your photo or video (§3).
> 3. Select `welcome.jpg` in the filmstrip and delete it with the
>    **Delete** button of the control bar (§2.2). Deleting needs the
>    Admin role.
>
> Upgrades never bring `welcome.jpg` back.

> **Uploading from a slow connection**: photos are shrunk and videos
> compressed automatically to keep uploads fast (§3). If you care about
> keeping a photo or video at full quality, wait until you're on a fast connection (home Wi-Fi) to
> publish it.

> **Language**: unlike the desktop interface (§2.1), mobile has no
> language switcher of its own — it always follows the phone's own
> browser/system language automatically. To force a specific language
> instead, open the app once with `?lng=en` (or `fr`/`de`/`es`) added to
> the end of the URL — it's remembered after that, on that phone, until
> you do the same thing again with a different code.

## 15. Gallery 3.0 (preview)

Gallery 3.0 is a redesigned interface you can try at any time. It shows
the same pictures, comments, tags and rights as the classic interface
described in the rest of this manual, and you can go back whenever you
want.

- **Desktop** — **Try Gallery 3.0**, in the left column of the Gallery;
  **Classic gallery**, at the bottom of the left column, goes back.
- **Mobile** — **Menu → Try Gallery 3.0**, then **Menu → Classic
  gallery**.

The choice is remembered on that device, for your account.

### 15.1 What both have in common

- **Folder tiles** — years, months and sequences are shown as tiles,
  each with one of its pictures as a cover (the best-rated one first).
- **Photo map** (**Map**) — every picture with a GPS position, grouped by
  place. A picture without one is placed at its sequence's position
  (§7). Filter by year, month and event; click or tap a group to see its
  pictures, then a picture to open it.
- **Light and dark mode** — the sun/moon button (desktop: bottom of the
  left column; mobile: top right). The choice is saved in your account
  and used on all your devices. It is the same setting as the
  **Presentation** in Admin → Configure (§8.2): light saves *Bright
  Gallery*, dark saves *Dark Gallery*. With another presentation, Gallery
  3.0 uses whichever of the two modes is closest.

### 15.2 Desktop

Selecting a sequence opens it as a **mosaic**; click a picture to open
the **viewer**, and use the button at the top right to switch between the
two. The button next to it hides or shows the filmstrip. Comments and tags are
shown under the picture, with **Edit sequence** and **Edit details**
beside them.

**Favorites** — a heart appears when you point at a picture in the mosaic,
and is always shown next to the picture's name under the viewer. Click it
to add the picture to your personal favorites, the same ones as on
mobile (§15.3). **Favorites**, in the left column, gathers them all: browse
them like a sequence, share them all with **Share my favorites**, or open a
picture's own sequence with the folder button of its control bar. While
you browse a sequence that contains some of your favorites, **Share
favorites** above it shares only those.

In a narrow window, the left column is folded away: open it with the
menu button at the top left.

### 15.3 Mobile

- **Tabs** at the bottom: Gallery, Search, Map and Publish.
- **Path** — the top bar shows the complete path of where you are. Tap a
  name to go straight to that folder, or the arrow to go up (from a
  picture, back to its gallery).
- **Viewer** — swipe, pinch to zoom, and double-tap to hide the bars, as
  in §10.1. **Pinching in** at normal size goes back to the gallery, on
  the picture you were looking at. The numbered button hides or shows the
  filmstrip: under the picture when the phone is upright, on its right
  when it is lying down.
- **See the sequence** — shown while you look at a search result, a
  favorite or a memory: opens the sequence that picture belongs to.
- **Favorites** — tap the heart on a picture. Your favorites are personal
  (nobody else sees them), stored in your account, and gathered under
  **Favorites** on the Gallery's first page.
- **On this day** — pictures taken on today's date in previous years.
- **Share** — the button above the pictures of a sequence, which stays
  visible while you scroll, or the one under a picture in the viewer.
- **Share my favorites** — the third choice in the Share popup (§9.4): your
  favorites of the current sequence or, from the Favorites page, all of
  them. Like a shared search result, the link shows the list as it was
  when you shared it, for 30 days, up to the maximum set in Admin →
  Configure.
- **Publish** — the files you picked are shown first, and you can remove
  some of them. During the upload, **Cancel** stops right away, even in the
  middle of a file; **Stop after this file** finishes the current one
  first. Whatever wasn't sent stays selected. Once a file is completely
  sent, the server is already storing it and it can no longer be
  cancelled.

## 16. Glossary

- **Sequence** — a directory in the `year / month / sequence` tree that
  actually holds pictures and videos; what you browse, comment on, tag,
  and share (§2.1).
- **Current sequence** — the sequence whose pictures you're looking at
  right now, the one highlighted in the directory tree (§2.1) or reached
  through Go (§9.2); uploads go there when date sorting is off (§3).
- **Tag** (also called an *attribute* in a few places in the interface)
  — a free-form label attached to a sequence or a picture, independent
  of where it sits in the `year/month/sequence` tree; can be organized
  into a parent/child tree of its own (§4).
- **Post-it** — the note overlaid on the current picture, holding the
  sequence's own comment above a divider line and the current picture's
  comment below it (§2.3 on desktop, §10.3 on mobile).
- **Group** — the unit access is restricted by; every sequence and every
  user belongs to at least one, defaulting to a single shared `public`
  group unless you deliberately create more (§2.3, §8.1).
- **Role** — what a user is allowed to do within one particular group —
  Admin, Writer, Reader, or Lower (§8.1).
- **Shared link** — a signed, time-limited (30-day) URL that lets someone
  with no account view a single picture or a whole sequence, read-only,
  without signing in (§6, §9.4).
- **Picture editor** — the popup that rotates, crops, or straightens a
  picture, changing the stored picture itself (§2.5).
