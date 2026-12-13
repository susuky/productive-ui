for s in 1440x900 390x844 320x568 390x640 320x480;do
for st in initial active;do
if [ "$s" = '1440x900' ];then montage V25/$s-$st.png V29/$s-$st.png V17/$s-$st.png V28/$s-$st.png -tile 2x2 -geometry '864x540+4+4' $s-$st.png 
else montage V25/$s-$st.png V29/$s-$st.png V17/$s-$st.png V28/$s-$st.png -tile 4x1 -geometry +4+4 $s-$st.png;fi
done
done
