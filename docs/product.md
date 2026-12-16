# Product

Saga makes historical questions fun to ask by visualizing the answers. It is our entry for the [Burn The Chat](https://burnthechat.com) hackathon.

Who it is for is not decided yet. Write it here once it is, and add each screen as it is decided.

## Screens

There is no sidebar. A floating rail holds three buttons: the first starts a new chat and clears the draft, the second opens the list of past chats, and the third toggles the theme. Hovering or focusing a button shows its name, and moving to the next one shows that name right away. Chats are not saved yet, so the list is empty.

### New chat, at `/`

A welcome line, a subtitle, the composer, and four example questions. Each example shows a drawing of the kind of answer it gets: a map, a timeline, a size comparison, or overlapping lifespans. Choosing an example fills the composer and focuses it without sending. The composer takes text and files. Pressing `/` anywhere on the screen focuses it. While it is empty it types out questions to ask. Focusing it holds the question on screen, Tab fills it in without sending, and Escape dismisses it. Hovering or focusing an example plays its drawing. Sending replaces the examples with the time travel wait: the hourglass turns over while the year rolls back, and lands on the answer's year when it is known. Only the four examples have a year so far. Nothing is connected to the agent yet, so the wait ends in a note that Saga can't answer yet. The draft is kept, and editing it brings the examples back.

A landscape painting runs along the bottom of the screen, below the composer and mostly below the examples. It paints itself in when the screen opens, and moving the pointer through it smears the paint, which heals after a few seconds. It does not change while you type.

## Hackathon constraints

From burnthechat.com, read on 17 December 2026. Check the site before you submit.

- Submissions close on 20 December 2026 at 11:59 PM PT.
- OpenUI is required, and it has to do real work in the build.
- Tracks are Renderer, Application, and Wildcard.
- An Application entry needs a demo video of about one minute. A live link is optional.
- A submission needs a name, a one-line description, the track, a repo link, the video, and a public post on X or LinkedIn that tags OpenUI and links to the build.
