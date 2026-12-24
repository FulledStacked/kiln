# Kiln

*A tiny local database for web apps.*

Part of [Understory Studio](https://FulledStacked.github.io/understory).

## What it is

Kiln is a small wrapper around IndexedDB with a JSON-shaped API. It gives you a simple
way to store and retrieve objects in the browser, with no dependencies and no build step.

## Try it online

**[https://FulledStacked.github.io/kiln/](https://FulledStacked.github.io/kiln/)**

## API

```js
const db = await Kiln.open("my-app");
const notes = db.collection("notes");

// add / update
await notes.put({ id: "1", text: "Hello" });

// read one
const note = await notes.get("1");

// read all
const all = await notes.all();

// filter
const filtered = await notes.where(n => n.text.includes("Hello"));

// delete one
await notes.delete("1");

// clear all
await notes.clear();
