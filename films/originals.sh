# Where each clip's full-quality recording lives. Sourced by prep.sh (films) and pages.sh (case pages).
O="${ORIGINALS:-$HOME/Downloads}"
original() {
  case $1 in
    map|profile|chat) echo "$O/$1.mov";;
    value[1-4]) echo "$O/$1.mp4";;
    warning|guidance|question-1|modified|calibrate) echo "$O/design-walkthrough/$1.mp4";;
    end-survey) echo "${O%/*}/Documents/end-survey.mp4";;
    full-happy-path) echo "$O/Recordings/full happy path.mov";;
    full-error-path) echo "$O/Recordings/full error path.mov";;
    full-happy-path-singback-megan) echo "$O/Recordings/full happy path - singback-megan.mov";;
    full-error-path-singback-megan) echo "$O/Recordings/full error path - singback-megan.mov";;
    hint-flow-2) echo "$O/Hint Flow (2).mov";;
    retry-missed-questions) echo "$O/Retry Missed Questions.mov";;
  esac
}
