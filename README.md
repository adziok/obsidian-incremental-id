# Obsidian Incremental Id Plugin

## Description
A plugin that allows you to generate a unique id like in Jira.
You declare a prefix like DN (from the daily notes) and simply add the templater code to your templates and see a unique number in each note.
Example: `DN-1`, `DN-2`, etc..

## How to use it?
First you need to go to settings and declare a new ID.
Later you can generate them with the command: `Insert {name id}`.
Or you can add the code to the templater and do it automatically:
```javascript
<% await app.insertIncrementalId('{prefix}') %>
```

Example:
```javascript
<% await app.insertIncrementalId('DN') %>
```

### Change an existing ID
Each ID has a name, a prefix, a separator (`-` by default), its current iteration and optional leading zeros. You can rename an existing ID, and change its separator and current iteration. Its prefix can't change, because commands and templates refer to it.

- **No separator:** clear the separator field to get IDs like `TD1`. With a prefix that ends in a digit, such as `R8`, IDs without a separator can be hard to read: `R81` is `R8` + `1`.
- **Current iteration** is the last number used, so the next ID gets the following number. Lowering it can create IDs that already exist.

### Reuse the same ID in template
If you want to reuse the same ID in the template you can use the following code:
```javascript
<% await app.insertCurrentIncrementalId('DN') %>
```

## Using several devices
Counters are stored in the plugin's `data.json`. If you sync your vault, for example with Obsidian Sync, the plugin reads the latest synced counters before generating each ID, and it picks up settings that change on another device.

Sync isn't instant, though. If two devices generate an ID from the same counter before the change has synced, both can get the same ID. To avoid that, give each device its own ID definition (prefix), or wait for sync to finish before generating IDs on another device.

## Why?
I'm creating this plugin because I'm starting to use the kanban plugin and I want to have the option to reference a specific note in commits.