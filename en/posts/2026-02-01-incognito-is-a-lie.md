---
title: 'Incognito mode is an illusion: Why Google knows who you are, even in disguise'
permalink: /en/posts/rezhim-inkognito-cze-ilyuziya-chomu-google-znaye-hto-vi-navit-u-masczi/
date: 2026-02-01T08:00:00.000Z
description: >-
  You think that Ctrl+Shift+N makes you anonymous We dispel the main myth of the
  internet What is Browser Fingerprinting, how sites see through VPN, and how to
  check your uniqueness
tags:
  - Cybersecurity
  - Guides
thumbnail:
  image: images/uploads/incognito-myth.jpg
  alt: >-
    Людина в масці Гая Фокса сидить за ноутбуком, але на екрані відображається
    її справжнє обличчя та системні дані.
ai_summary: >-
  The article dispels the myth about the anonymity of the Incognito mode. It
  explains the Browser Fingerprinting technology which identifies the user by
  the unique characteristics of the browser and hardware without using Cookies.
  It provides a link to the EFF test and recommendations for protection using
  Brave, Tor, and Firefox Hardening.
---
You press `Ctrl + Shift + N`. The browser becomes dark. A spy icon appears in glasses.
You think: *"Huh, now I'm invisible. No one will know that I'm googling a gift for my wife (or watching something I shouldn't)"*.

**Bad news:** You're wrong.
Incognito mode hides your history from **your wife** (if she sits down at your computer), but it doesn't hide you from **sites, providers, and ad networks**.

Today we're discussing a technology that's scarier than Cookies - **Browser Fingerprinting (Digital Fingerprint)**.

## What is a "Digital Fingerprint"? 

Imagine you enter a store wearing a mask. No one sees your face.
But the security guard says: *"Oh, hi, Max! I recognized you because only you wear those size 45 sneakers, have a tattoo on your wrist, and limp on your left leg"*.

Sites do the same thing. They don't look at your IP (which can be changed with a VPN). They look at the **set of small details**:
1.  **Screen resolution:** 1920x1080? Okay.
2.  **Fonts:** You have a specific font installed for Photoshop? That's rare.
3.  **Video driver version:** Nvidia 535.129? Noted.
4.  **Time zone and system language:** UTC+2, uk-UA.
5.  **Battery charge level:** Yes, HTML5 allows them to see even that.

When the algorithm collects these 50+ parameters, it gets a **unique hash**. The likelihood that someone else has the same set of parameters is negligible.

![Visualization of a browser's digital fingerprint, consisting of various system parameters](images/uploads/browser-fingerprinting-visualized.jpg "This is what your 'digital passport' looks like, which sites can see")

You're a unique snowflake. And you're easy to track.

## Experiment: How Unique Are You? 

Don't believe it? Let's check right now.
There's a cool project from **EFF (Electronic Frontier Foundation)** - an organization that protects digital rights.

👉 **[Take the Cover Your Tracks test](https://coveryourtracks.eff.org/)**

Go there (even in Incognito). Click "Test your browser".
If you see the message **"Yes, you have a unique fingerprint"** - congratulations, Incognito mode isn't working. Sites know it's you returning to the page, even if you cleared cookies.

## How to Protect Yourself? (Real Methods) 

VPN won't help here, as it only changes the IP. You need to "blur" the browser's fingerprint itself.

### 1. Lying Browsers (For Beginners)
You need a browser that intentionally provides sites with standard, "gray" data, making you similar to millions of others.
* **Brave:** Blocks most fingerprinting scripts out of the box. The simplest option for everyday use.
* **Mullvad Browser:** Developed in collaboration with the Tor Project, but works without the Tor network. Excellent balance of privacy and speed.

### 2. Tor Browser (For Paranoids)
This is the gold standard. Tor Browser makes all its users look **absolutely identical** (same window size, same fonts). The site can't distinguish you from another Tor user.

### 3. Firefox + Hardening (For Pros)
If you love Firefox:
* Enter `about:config` in the address bar (and agree to the risk).
* Find the `privacy.resistFingerprinting` parameter.
* Change its value to `true`.
* *Note:* This may break some sites that rely on precise time or canvas size determination, but anonymity requires sacrifices.

## Conclusion

Incognito mode is a useful thing for buying tickets without a markup or logging into a second email account. But it's **not a means of anonymity**. It's just a means of "not leaving traces on this particular computer".

If you want real online privacy - switch to **Brave** or **Tor**.
And for now - take the EFF test and write in the comments: how unique are you? 👇
