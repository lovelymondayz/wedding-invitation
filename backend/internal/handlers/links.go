package handlers

import (
	"fmt"
	"net/url"
	"path"
	"strings"
)

// Couples' links end up in href and src attributes of a page that holds the visitor's login, so a
// javascript: or data: link would run there. The frontend checks again for values that are already stored.

// coupleLinks are the couple settings that hold a link, with their name on the settings page.
var coupleLinks = map[string]struct {
	label string
	check func(string) error
}{
	"maps_url":       {"Maps URL", checkLink},
	"maps_embed_url": {"Maps Embed URL", checkMapEmbed},
	"video_url":      {"Video URL", checkLink},
	"music_url":      {"Music URL", checkMusicLink},
}

func checkLink(link string) error {
	_, err := parseHTTPS(link)
	return err
}

func parseHTTPS(link string) (*url.URL, error) {
	u, err := url.Parse(link)
	if err != nil || u.Scheme != "https" || u.Hostname() == "" || u.User != nil {
		return nil, fmt.Errorf("must be a full address that starts with https://")
	}
	return u, nil
}

// checkMapEmbed takes only Google Maps: the address is loaded in a frame on the invitation.
func checkMapEmbed(link string) error {
	u, err := parseHTTPS(link)
	if err != nil {
		return err
	}
	switch strings.ToLower(u.Host) {
	case "www.google.com", "google.com", "maps.google.com":
		if p := path.Clean(u.Path); p == "/maps" || strings.HasPrefix(p, "/maps/") {
			return nil
		}
	}
	return fmt.Errorf("must be the address from Google Maps, Share, Embed a map, without the code around it")
}

// checkMusicLink also takes files on our own server, such as /music/song.mp3.
func checkMusicLink(link string) error {
	if strings.HasPrefix(link, "/") && !strings.HasPrefix(link, "//") && !strings.Contains(link, "\\") {
		return nil
	}
	return checkLink(link)
}

// musicSource names the player a link belongs to, by its host.
func musicSource(link string) string {
	u, err := url.Parse(link)
	if err != nil {
		return "direct"
	}
	host := strings.ToLower(u.Hostname())
	for source, domains := range map[string][]string{
		"spotify":    {"spotify.com"},
		"youtube":    {"youtube.com", "youtu.be"},
		"soundcloud": {"soundcloud.com"},
		"vimeo":      {"vimeo.com"},
	} {
		for _, domain := range domains {
			if host == domain || strings.HasSuffix(host, "."+domain) {
				return source
			}
		}
	}
	return "direct"
}
