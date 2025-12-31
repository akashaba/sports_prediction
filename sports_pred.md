
I want you to create an app that acts like a game for predicting matches.
This app can have different sports but for now we can only have soccer, we should be having different divisions and for now for example 
we can have English premier league and championship. For each division we shall have leagues(created by the users or admin assigned a 6 letter code that other members can use to join the league and compete). Each division shall have match days created by the admin and each match day shall have fixtures for users to predict in each league. These match day fixtures should be available for all the members in different league of the same division.

HOW MATCHES ARE ADDED
The admin adds the matches for different divisions for the match day.
E.g 
Division: EPL
Matchday: 1
Matches: team A vs team B
         team C vs team D
         team E vs team F
         team G vs team H
         team I vs team J
         team K vs team L
         team M vs team N
These will be the same teams in next match day but different matches

PREDICTIONS.
When the match day is created with the different matches in different divisions. The user should be able to access the matches from their league's dashboard and start predicting. An example would be 
         team A 1-1 team B
         team C 2-0 team D
         team E 0-0 team F
         team G 0-1 team H
         team I 1-1 team J
         team K 3-1 team L
         team M 0-2 team N
then they will save

RESULTS AND SCORING
When the match day ends, the admin will be able to update with the results from the fixtures. 
After updating the results the system should calculate and score to the user based on their prediction and the results
An example
if the user predicted team A 1-1 team B but the final result is team A 2-1 team B, the user predicted a draw and the game ended into a win so the user gets 0 score for that prediction.
if the user predicted team C 2-0 team D and the final result was team C 2-1 team D, the user predicted a win for team C which it won but not the correct score so the user gets 3 points for a correct prediction but not correct score.
if the user predicted team G 0-1 team H and the final result is team G 0-1 team H, the user predicted the exact score and a win for team H so the user gets 5 point.
If the user predicts team E 0-0 team F and the final result is team E 2-2 team F, then the user predicted a draw but not the correct score, the user gets 3 points.

The total points accumulated for user in that match day will be done at the end of match day after scoring then added on the total for the whole season.

On the frontend the user should be able to see the table with list of all members in the league sorted buy the decending order based on the total points accumulated in the season.



Requirements:
- You will create 2 folders backend and frontend
- for the backend you will use spring boot
- database you will use the in memory database (H2) for local development and postgres for production
- for the frontend use react/vite with either .ts or .js

