// Package tavern implements GnomeQuest, an escrowed micro-bounty and
// guild reputation realm on Gno.land (gnoland-1) with GnoWeb Markdown rendering.
package tavern

import (
	"chain"
	"chain/banker"
	"chain/runtime"
	"strconv"
	"strings"

	"gno.land/p/nt/avl/v0"
	"gno.land/p/nt/seqid/v0"
	ufmt "gno.land/p/nt/ufmt/v0"
)

const (
	StatusOpen      = "OPEN"
	StatusClaimed   = "CLAIMED"
	StatusSubmitted = "SUBMITTED"
	StatusPaid      = "PAID"
	StatusCancelled = "CANCELLED"
)

type Quest struct {
	ID             uint64
	Patron         address
	Title          string
	Description    string
	Tags           string
	RewardUgnot    int64
	DeadlineHeight int64
	Status         string
	Builder        address
	ClaimPitch     string
	RepoURL        string
	CommitHash     string
	CreatedHeight  int64
}

type GuildProfile struct {
	Address         address
	CompletedQuests int64
	TotalEarned     int64
	XP              int64
}

var (
	questSeq seqid.ID
	quests   *avl.Tree // seqid string -> *Quest
	profiles *avl.Tree // address string -> *GuildProfile
)

func init() {
	quests = avl.NewTree()
	profiles = avl.NewTree()
}

// PostQuest creates a new escrowed ugnot bounty quest and locks OriginSend ugnot inside the realm.
func PostQuest(cur realm, title, description, tags string, deadlineHeight int64) uint64 {
	caller := runtime.OriginCaller()
	sent := banker.OriginSend()
	ugnot := sent.AmountOf("ugnot")
	if ugnot <= 0 {
		panic("must attach positive ugnot reward")
	}
	if strings.TrimSpace(title) == "" {
		panic("quest title is required")
	}
	curHeight := runtime.ChainHeight()
	if deadlineHeight <= curHeight {
		panic("deadlineHeight must be in the future")
	}

	id := uint64(questSeq.Next())
	q := &Quest{
		ID:             id,
		Patron:         caller,
		Title:          strings.TrimSpace(title),
		Description:    strings.TrimSpace(description),
		Tags:           strings.TrimSpace(tags),
		RewardUgnot:    ugnot,
		DeadlineHeight: deadlineHeight,
		Status:         StatusOpen,
		CreatedHeight:  curHeight,
	}
	quests.Set(seqid.ID(id).String(), q)
	return id
}

// ClaimQuest assigns the caller as builder on an OPEN quest before deadlineHeight.
func ClaimQuest(cur realm, questID uint64, pitch string) {
	q := mustGetQuest(questID)
	if q.Status != StatusOpen {
		panic("quest is not open for claiming")
	}
	if runtime.ChainHeight() > q.DeadlineHeight {
		panic("quest deadline has passed")
	}
	caller := runtime.OriginCaller()
	if caller == q.Patron {
		panic("patron cannot claim own quest")
	}
	q.Builder = caller
	q.ClaimPitch = strings.TrimSpace(pitch)
	q.Status = StatusClaimed
}

// SubmitProof records verifiable deliverable proof for a CLAIMED quest.
func SubmitProof(cur realm, questID uint64, repoURL, commitHash string) {
	q := mustGetQuest(questID)
	if q.Status != StatusClaimed {
		panic("quest must be in CLAIMED state")
	}
	caller := runtime.OriginCaller()
	if caller != q.Builder {
		panic("only assigned builder can submit proof")
	}
	if strings.TrimSpace(repoURL) == "" || strings.TrimSpace(commitHash) == "" {
		panic("repoURL and commitHash are required")
	}
	q.RepoURL = strings.TrimSpace(repoURL)
	q.CommitHash = strings.TrimSpace(commitHash)
	q.Status = StatusSubmitted
}

// ApproveAndPayout allows the quest patron to release escrowed ugnot to the builder and award XP.
func ApproveAndPayout(cur realm, questID uint64) {
	q := mustGetQuest(questID)
	if q.Status != StatusSubmitted {
		panic("quest proof has not been submitted")
	}
	caller := runtime.OriginCaller()
	if caller != q.Patron {
		panic("only quest patron can approve payout")
	}

	realmAddr := runtime.CurrentRealm().Address()
	b := banker.NewBanker(banker.BankerTypeRealmSend)
	b.SendCoins(realmAddr, q.Builder, chain.Coins{chain.NewCoin("ugnot", q.RewardUgnot)})

	q.Status = StatusPaid
	awardGuildXP(q.Builder, q.RewardUgnot)
}

// CancelExpiredQuest refunds escrowed ugnot to the patron when OPEN, or when CLAIMED past deadline.
func CancelExpiredQuest(cur realm, questID uint64) {
	q := mustGetQuest(questID)
	caller := runtime.OriginCaller()
	if caller != q.Patron {
		panic("only quest patron can cancel")
	}
	if q.Status == StatusClaimed && runtime.ChainHeight() <= q.DeadlineHeight {
		panic("cannot cancel active claimed quest before deadline")
	}
	if q.Status != StatusOpen && q.Status != StatusClaimed {
		panic("quest cannot be cancelled in current status")
	}

	realmAddr := runtime.CurrentRealm().Address()
	b := banker.NewBanker(banker.BankerTypeRealmSend)
	b.SendCoins(realmAddr, q.Patron, chain.Coins{chain.NewCoin("ugnot", q.RewardUgnot)})

	q.Status = StatusCancelled
}

// GetQuestSummary returns a pipe-delimited summary for vm/qeval inspection.
func GetQuestSummary(questID uint64) string {
	q := mustGetQuest(questID)
	return ufmt.Sprintf("id=%d|status=%s|reward=%d|patron=%s|builder=%s|title=%s",
		q.ID, q.Status, q.RewardUgnot, q.Patron.String(), q.Builder.String(), q.Title)
}

// GetReputation returns a pipe-delimited guild profile summary for vm/qeval inspection.
func GetReputation(addrStr string) string {
	raw, exists := profiles.Get(addrStr)
	if !exists {
		return ufmt.Sprintf("address=%s|completed=0|earned=0|xp=0", addrStr)
	}
	p := raw.(*GuildProfile)
	return ufmt.Sprintf("address=%s|completed=%d|earned=%d|xp=%d",
		p.Address.String(), p.CompletedQuests, p.TotalEarned, p.XP)
}

// Render serves GnoWeb Markdown pages for `/`, `quest/<id>`, `guild/<addr>`, and `leaderboard`.
func Render(path string) string {
	clean := strings.Trim(path, "/")
	if clean == "" {
		return renderHome()
	}
	if clean == "leaderboard" {
		return renderLeaderboard()
	}
	if strings.HasPrefix(clean, "quest/") {
		idStr := strings.TrimPrefix(clean, "quest/")
		id, err := strconv.ParseUint(idStr, 10, 64)
		if err != nil {
			return "# Invalid Quest ID\n"
		}
		return renderQuestDetail(id)
	}
	if strings.HasPrefix(clean, "guild/") {
		addrStr := strings.TrimPrefix(clean, "guild/")
		return "# Guild Profile: " + addrStr + "\n\n" + GetReputation(addrStr) + "\n"
	}
	return "# GnomeQuest Tavern\n\nUnknown path: `" + clean + "`\n"
}

func renderHome() string {
	var sb strings.Builder
	sb.WriteString("# GnomeQuest — Gno.land Tavern Bounties\n\n")
	sb.WriteString("Escrowed `ugnot` micro-bounties with on-chain proof submission & guild XP.\n\n")
	sb.WriteString("[View Guild Leaderboard](/r/gnome/tavern:leaderboard)\n\n")
	sb.WriteString("| ID | Title | Reward (ugnot) | Status | Patron |\n")
	sb.WriteString("| --- | --- | --- | --- | --- |\n")
	quests.ReverseIterate("", "", func(key string, val any) bool {
		q := val.(*Quest)
		sb.WriteString(ufmt.Sprintf("| [#%d](/r/gnome/tavern:quest/%d) | %s | %d | %s | `%s` |\n",
			q.ID, q.ID, q.Title, q.RewardUgnot, q.Status, q.Patron.String()))
		return false
	})
	return sb.String()
}

func renderQuestDetail(id uint64) string {
	raw, exists := quests.Get(seqid.ID(id).String())
	if !exists {
		return ufmt.Sprintf("# Quest #%d Not Found\n", id)
	}
	q := raw.(*Quest)
	return ufmt.Sprintf("# Quest #%d: %s\n\n- **Status:** %s\n- **Reward:** %d ugnot\n- **Patron:** `%s`\n- **Builder:** `%s`\n- **Tags:** %s\n- **Deadline Height:** %d\n\n%s\n",
		q.ID, q.Title, q.Status, q.RewardUgnot, q.Patron.String(), q.Builder.String(), q.Tags, q.DeadlineHeight, q.Description)
}

func renderLeaderboard() string {
	var sb strings.Builder
	sb.WriteString("# GnomeQuest Guild Leaderboard\n\n")
	sb.WriteString("| Builder | Quests | Total Earned (ugnot) | XP |\n")
	sb.WriteString("| --- | --- | --- | --- |\n")
	profiles.Iterate("", "", func(key string, val any) bool {
		p := val.(*GuildProfile)
		sb.WriteString(ufmt.Sprintf("| `%s` | %d | %d | %d |\n",
			p.Address.String(), p.CompletedQuests, p.TotalEarned, p.XP))
		return false
	})
	return sb.String()
}

func mustGetQuest(questID uint64) *Quest {
	raw, exists := quests.Get(seqid.ID(questID).String())
	if !exists {
		panic("quest not found")
	}
	return raw.(*Quest)
}

func awardGuildXP(builder address, rewardUgnot int64) {
	key := builder.String()
	var profile *GuildProfile
	if raw, exists := profiles.Get(key); exists {
		profile = raw.(*GuildProfile)
	} else {
		profile = &GuildProfile{Address: builder}
	}
	profile.CompletedQuests++
	profile.TotalEarned += rewardUgnot
	profile.XP += 100 + (rewardUgnot / 10000)
	profiles.Set(key, profile)
}
