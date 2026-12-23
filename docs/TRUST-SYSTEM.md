# Trust system (MVP)

Peminjam Handal is separate from Peminjamkan Handal. A completed lending transaction gives the lender +10 Peminjamkan Handal. The borrower receives +3 for completion and +5 more when returned on time. Unique ledger keys prevent the same point type being recorded twice for one user/transaction. No score is awarded before lender-confirmed completion.

Borrower Trust Score is `60 + 40 × on-time completed returns / completed returns`, rounded to an integer from 60–100, with sample count shown. New users show no evaluated score until a completed return exists. Three or more recorded late returns create an internal WATCH flag. A flag is not a finding of wrongdoing and is not exposed on public profiles. Reviews, flag appeals, verified dispute outcomes, and admin reputation correction UI remain future work.
