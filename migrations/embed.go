// Package migrations embeds the numbered SQL migration files.
package migrations

import "embed"

//go:embed *.up.sql
var FS embed.FS
