for s in 390x844 320x568 390x640 320x480; do
for st in received-first phone-east phone-west phone-edit; do
montage V25/$s-$st.png V29/$s-$st.png V17/$s-$st.png V28/$s-$st.png -tile 4x1 -geometry +4+4 $s-$st.png
done; done
