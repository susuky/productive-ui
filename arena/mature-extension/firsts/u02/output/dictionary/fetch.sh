for file in en_US.aff en_US.dic; do
  curl -fLsS --max-time 12 https://cdn.jsdelivr.net/codemirror.spell-checker/latest/$file -o output/dictionary/$file && head -c 350 output/dictionary/$file
done
curl -fsSL --max-time 12 https://raw.githubusercontent.com/NextStepWebs/codemirror-spell-checker/master/LICENSE -o output/dictionary/LICENSE && head output/dictionary/LICENSE
