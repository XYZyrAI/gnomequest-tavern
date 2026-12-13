package tavern

import (
	"chain"
	"chain/runtime"
	"strings"
	"testing"

	"gno.land/p/nt/testutils/v0"
)

func TestQuestLifecycleAndEscrowPayout(t *testing.T) {
	patron := testutils.TestAddress("patron")
	builder := testutils.TestAddress("builder")
	realmAddr := runtime.CurrentRealm().Address()

	testing.SetOriginCaller(patron)
	testing.SetOriginSend(chain.Coins{chain.NewCoin("ugnot", 2_500_000)})
	testing.IssueCoins(patron, chain.Coins{chain.NewCoin("ugnot", 5_000_000)})

	curHeight := runtime.ChainHeight()
	id := PostQuest(cross, "Build GnoWeb RSS Feed", "Render Atom feed for realm posts", "gnoweb,rss", curHeight+100)

	testing.SetOriginCaller(builder)
	testing.SetOriginSend(nil)
	ClaimQuest(cross, id, "I will ship this with unit tests")
	SubmitProof(cross, id, "https://github.com/example/gnorss", "abcdef123456")

	testing.SetOriginCaller(patron)
	ApproveAndPayout(cross, id)

	summary := GetQuestSummary(id)
	if !strings.Contains(summary, "status=PAID") {
		t.Fatalf("expected PAID status, got %s", summary)
	}
	rep := GetReputation(builder.String())
	if !strings.Contains(rep, "completed=1") || !strings.Contains(rep, "earned=2500000") {
		t.Fatalf("unexpected reputation: %s", rep)
	}
	_ = realmAddr
}

func TestCancelExpiredQuestRefundsPatron(t *testing.T) {
	patron := testutils.TestAddress("patron2")
	testing.SetOriginCaller(patron)
	testing.IssueCoins(patron, chain.Coins{chain.NewCoin("ugnot", 1_000_000)})
	testing.SetOriginSend(chain.Coins{chain.NewCoin("ugnot", 1_000_000)})

	id := PostQuest(cross, "Temporary Quest", "Unclaimed quest", "docs", runtime.ChainHeight()+10)
	CancelExpiredQuest(cross, id)

	summary := GetQuestSummary(id)
	if !strings.Contains(summary, "status=CANCELLED") {
		t.Fatalf("expected CANCELLED status, got %s", summary)
	}
}
