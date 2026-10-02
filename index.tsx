/* eslint-disable react-native/no-inline-styles */
import React, { useState, useRef, useEffect, JSX } from "react";
import {
  View,
  FlatList,
  Dimensions,
  StyleSheet,
  ViewStyle,
  StyleProp,
  ImageBackground,
} from "react-native";

interface CarouselProps {
  data: any[];
  renderItem?: (item: any) => JSX.Element;
  autoScroll?: boolean;
  scrollInterval?: number;
  showPagination?: boolean;
  containerStyle?: StyleProp<ViewStyle>;
  paginationContainerStyle?: StyleProp<ViewStyle>;
  paginationDotStyle?: StyleProp<ViewStyle>;
}

const { width: screenWidth } = Dimensions.get("window");

const BasicCarousel = ({
  data,
  renderItem,
  autoScroll = true,
  scrollInterval = 3000,
  showPagination = true,
  containerStyle,
  paginationContainerStyle,
  paginationDotStyle,
}: CarouselProps) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isInteracting, setIsInteracting] = useState(false);
  const flatListRef = useRef<FlatList<any>>(null);
  const activeIndexRef = useRef(0);

  useEffect(() => {
    const nextIndex = Math.min(activeIndexRef.current, Math.max(data.length - 1, 0));
    activeIndexRef.current = nextIndex;
    setActiveIndex(nextIndex);
  }, [data.length]);

  useEffect(() => {
    if (autoScroll && !isInteracting && data.length > 1) {
      const timerId = setInterval(() => {
        const nextIndex =
          activeIndexRef.current >= data.length - 1
            ? 0
            : activeIndexRef.current + 1;

        activeIndexRef.current = nextIndex;
        setActiveIndex(nextIndex);
        flatListRef.current?.scrollToIndex({ index: nextIndex, animated: true });
      }, scrollInterval);

      return () => clearInterval(timerId);
    }
  }, [autoScroll, data.length, isInteracting, scrollInterval]);

  const onViewableItemsChanged = useRef(
    ({ viewableItems }: { viewableItems: any }) => {
      const nextIndex = viewableItems[0]?.index;
      if (typeof nextIndex === "number") {
        activeIndexRef.current = nextIndex;
        setActiveIndex(nextIndex);
      }
    },
  ).current;

  const handleScrollToIndexFailed = ({ index }: { index: number }) => {
    flatListRef.current?.scrollToOffset({
      offset: index * screenWidth,
      animated: true,
    });
  };

  if (!data || data.length === 0) {
    return null;
  }

  return (
    <View style={containerStyle}>
      <FlatList
        ref={flatListRef}
        data={data}
        renderItem={({ item }) =>
          renderItem ? renderItem(item) : <DefaultCarouselCard item={item} />
        }
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onViewableItemsChanged={onViewableItemsChanged}
        onScrollBeginDrag={() => setIsInteracting(true)}
        onMomentumScrollEnd={() => setIsInteracting(false)}
        onScrollToIndexFailed={handleScrollToIndexFailed}
        scrollEventThrottle={16}
        viewabilityConfig={{ viewAreaCoveragePercentThreshold: 50 }}
        getItemLayout={(_, index) => ({
          length: screenWidth,
          offset: screenWidth * index,
          index,
        })}
        keyExtractor={(_, index) => index.toString()}
      />

      {showPagination && data.length > 1 && (
        <View style={[styles.paginationContainer, paginationContainerStyle]}>
          {data.map((_, index) => (
            <View
              key={index}
              style={[
                styles.paginationDot,
                paginationDotStyle,
                {
                  width: index === activeIndex ? 20 : 8,
                  opacity: index === activeIndex ? 1 : 0.5,
                },
              ]}
            />
          ))}
        </View>
      )}
    </View>
  );
};

const DefaultCarouselCard = ({ item }: { item: any }) => {
  const imageSource = typeof item === "object" ? item?.image : undefined;
  const imageUri =
    typeof imageSource === "string"
      ? imageSource
      : imageSource?.[2]?.url ??
        imageSource?.[0]?.url ??
        "https://www.sciencealert.com/images/2026/01/ai_psychosis_header-3.jpg";

  return (
    <View style={styles.defaultCard}>
      <ImageBackground
        source={{ uri: imageUri }}
        style={styles.imageBackground}
        resizeMode="cover"
      />
    </View>
  );
};

const styles = StyleSheet.create({
  paginationContainer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 15,
  },
  paginationDot: {
    height: 8,
    backgroundColor: "#2196F3",
    marginHorizontal: 4,
    borderRadius: 4,
  },
  defaultCard: {
    width: screenWidth * 0.9,
    height: 200,
    marginHorizontal: screenWidth * 0.05,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 12,
    padding: 1,
    borderWidth: 0.5,
    overflow: "hidden",
  },
  imageBackground: {
    width: "100%",
    borderRadius: 12,
    overflow: "hidden",
    height: "100%",
  },
});

export default BasicCarousel;
export type { CarouselProps };
