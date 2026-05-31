import { View, Text, ScrollView, StyleSheet } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { LineItem } from '../../types/receipt';

interface PaperReceiptProps {
  receipt: {
    merchant_name: string;
    address?: string;
    vat_number?: string;
    cashier_info?: string;
    purchased_at: string;
    currency: string;
    line_items?: LineItem[];
    subtotal?: number;
    discount?: number;
    tax?: number;
    total: number;
    payment_method?: string;
    auth_code?: string;
    txn_id?: string;
  };
  compact?: boolean;
}

const BAR_WIDTHS = [3,2,4,2,3,1,4,3,2,4,1,3,2,4,3,1,2,4,3,2,1,3,4,2,3,1,4,2,3,4,1,2,3,4,2];
const BAR_HEIGHTS = [100,80,65,100,80,100,65,80,100,65,80,100,80,65,100,80,65,100,80,100,65,80,100,65,100,80,65,100,80,65,100,80,100,65,80];

function TornEdge({ flipped }: { flipped?: boolean }) {
  const width = 340;
  const height = 18;
  const path = `M0,${flipped ? 0 : height} ${Array.from({ length: 20 }, (_, i) => {
    const x1 = (i / 20) * width;
    const x2 = ((i + 0.5) / 20) * width;
    const x3 = ((i + 1) / 20) * width;
    const peak = flipped ? height : 0;
    const valley = flipped ? 0 : height;
    return `L${x1},${valley} Q${x2},${peak} ${x3},${valley}`;
  }).join(' ')} L${width},${flipped ? 0 : height} L${width},${flipped ? height : 0} L0,${flipped ? height : 0} Z`;

  return (
    <Svg width="100%" height={height} viewBox={`0 0 ${width} ${height}`}>
      <Path d={path} fill="#FAF6EE" />
    </Svg>
  );
}

function Rule({ style }: { style?: 'solid' | 'dashed' | 'double' }) {
  if (style === 'double') {
    return (
      <View style={styles.doubleRule}>
        <View style={styles.ruleLine} />
        <View style={[styles.ruleLine, { marginTop: 3 }]} />
      </View>
    );
  }
  if (style === 'dashed') {
    return (
      <View style={styles.dashedRule}>
        {Array.from({ length: 32 }).map((_, i) => (
          <View key={i} style={styles.dash} />
        ))}
      </View>
    );
  }
  return <View style={styles.solidRule} />;
}

function Row({ left, right, bold, green }: {
  left: string; right: string; bold?: boolean; green?: boolean;
}) {
  return (
    <View style={styles.row}>
      <Text style={[styles.rowText, bold && styles.bold, green && styles.discountText]}>{left}</Text>
      <Text style={[styles.rowText, bold && styles.bold, green && styles.discountText]}>{right}</Text>
    </View>
  );
}

function formatDateTime(iso: string) {
  const d = new Date(iso);
  const date = d.toLocaleDateString('en-AE', { day: '2-digit', month: 'short', year: 'numeric' });
  const time = d.toLocaleTimeString('en-AE', { hour: '2-digit', minute: '2-digit', hour12: false });
  return { date, time };
}

function Barcode() {
  return (
    <View style={styles.barcodeContainer}>
      {BAR_WIDTHS.map((w, i) => (
        <View
          key={i}
          style={{
            width: w,
            height: (BAR_HEIGHTS[i] / 100) * 36,
            backgroundColor: '#1A1A1A',
            alignSelf: 'flex-end',
          }}
        />
      ))}
    </View>
  );
}

export function PaperReceipt({ receipt, compact }: PaperReceiptProps) {
  const { date, time } = formatDateTime(receipt.purchased_at);
  const currency = receipt.currency ?? 'AED';
  const subtotal = receipt.subtotal ?? receipt.total;
  const discount = receipt.discount ?? 0;
  const tax = receipt.tax ?? 0;

  return (
    <View style={styles.outer}>
      <TornEdge />
      <View style={styles.paper}>
        {/* Store header */}
        <Text style={styles.storeName}>{receipt.merchant_name.toUpperCase()}</Text>
        {receipt.address ? (
          <Text style={styles.storeDetail}>{receipt.address}</Text>
        ) : null}
        {receipt.vat_number ? (
          <Text style={styles.storeDetail}>VAT No: {receipt.vat_number}</Text>
        ) : null}

        <Rule style="dashed" />

        {/* Date / time */}
        <View style={styles.row}>
          <Text style={styles.detailText}>Date: {date}</Text>
          <Text style={styles.detailText}>Time: {time}</Text>
        </View>
        {receipt.cashier_info ? (
          <Text style={[styles.detailText, { color: '#888', marginTop: 2 }]}>
            {receipt.cashier_info}
          </Text>
        ) : null}

        <Rule style="solid" />

        {/* Line items */}
        {!compact && receipt.line_items?.map((item, i) => {
          if (item.divider) {
            return (
              <View key={i} style={styles.dividerSection}>
                <Rule style="dashed" />
                <Text style={styles.sectionLabel}>- - {item.name} - -</Text>
                <Rule style="dashed" />
              </View>
            );
          }
          return (
            <View key={i} style={styles.lineItemBlock}>
              <View style={styles.row}>
                <Text style={styles.itemName} numberOfLines={2}>{item.name}</Text>
                <Text style={styles.itemTotal}>{currency} {item.total.toFixed(2)}</Text>
              </View>
              {item.qty && item.qty > 1 ? (
                <Text style={styles.itemDetail}>  {item.qty} × {currency} {item.price?.toFixed(2)}</Text>
              ) : null}
              {item.note ? (
                <Text style={styles.itemDetail}>  {item.note}</Text>
              ) : null}
            </View>
          );
        })}

        <Rule style="solid" />

        {/* Totals */}
        <Row left="SUBTOTAL" right={`${currency} ${subtotal.toFixed(2)}`} />
        {discount !== 0 ? (
          <Row
            left="DISCOUNT / SAVINGS"
            right={`${currency} ${discount.toFixed(2)}`}
            green
          />
        ) : null}
        <Row left={`VAT (0%)`} right={`${currency} ${tax.toFixed(2)}`} />

        <Rule style="double" />

        <Row left="TOTAL" right={`${currency} ${receipt.total.toFixed(2)}`} bold />

        <Rule style="dashed" />

        {/* Payment */}
        {receipt.payment_method ? (
          <>
            <Text style={styles.centreLabel}>PAYMENT METHOD</Text>
            <Text style={styles.centreValue}>{receipt.payment_method}</Text>
            {receipt.auth_code ? (
              <Text style={styles.centreLabel}>AUTH: {receipt.auth_code}</Text>
            ) : null}
          </>
        ) : null}

        <Rule style="dashed" />

        {/* Barcode */}
        <View style={styles.barcodeWrapper}>
          <Barcode />
        </View>
        {receipt.txn_id ? (
          <Text style={styles.txnId}>* {receipt.txn_id} *</Text>
        ) : null}

        <Rule style="dashed" />

        {/* Footer */}
        <Text style={styles.thankYou}>THANK YOU FOR SHOPPING</Text>
        <Text style={styles.tapliTag}>Delivered via tapli — no paper used</Text>
      </View>
      <TornEdge flipped />
    </View>
  );
}

const MONO = 'RobotoMono_400Regular';
const MONO_BOLD = 'RobotoMono_700Bold';

const styles = StyleSheet.create({
  outer: { width: '100%' },
  paper: {
    backgroundColor: '#FAF6EE',
    paddingTop: 20,
    paddingHorizontal: 20,
    paddingBottom: 36,
  },
  storeName: {
    fontFamily: MONO_BOLD,
    fontSize: 13,
    color: '#1A1A1A',
    textAlign: 'center',
    fontWeight: '700',
    marginBottom: 4,
  },
  storeDetail: {
    fontFamily: MONO,
    fontSize: 9,
    color: '#888',
    textAlign: 'center',
    marginBottom: 2,
  },
  solidRule: { height: 1, backgroundColor: '#1A1A1A', marginVertical: 8 },
  dashedRule: {
    flexDirection: 'row', overflow: 'hidden',
    height: 1, marginVertical: 8,
  },
  dash: { width: 5, height: 1, backgroundColor: '#444', marginRight: 3 },
  doubleRule: { marginVertical: 8 },
  ruleLine: { height: 1, backgroundColor: '#1A1A1A' },
  row: {
    flexDirection: 'row', justifyContent: 'space-between', marginBottom: 3,
  },
  rowText: {
    fontFamily: MONO,
    fontSize: 10,
    color: '#1A1A1A',
  },
  bold: { fontFamily: MONO_BOLD, fontSize: 13, fontWeight: '700' },
  discountText: { color: '#1a7a3a' },
  detailText: {
    fontFamily: MONO,
    fontSize: 9,
    color: '#444',
  },
  lineItemBlock: { marginBottom: 4 },
  itemName: {
    fontFamily: MONO,
    fontSize: 10,
    color: '#1A1A1A',
    flex: 1,
    marginRight: 8,
  },
  itemTotal: {
    fontFamily: MONO,
    fontSize: 10,
    color: '#1A1A1A',
  },
  itemDetail: {
    fontFamily: MONO,
    fontSize: 9,
    color: '#888',
    marginBottom: 1,
  },
  sectionLabel: {
    fontFamily: MONO,
    fontSize: 8,
    color: '#888',
    textAlign: 'center',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginVertical: 2,
  },
  dividerSection: { marginVertical: 2 },
  centreLabel: {
    fontFamily: MONO,
    fontSize: 9,
    color: '#888',
    textAlign: 'center',
    marginBottom: 2,
  },
  centreValue: {
    fontFamily: MONO_BOLD,
    fontSize: 9,
    color: '#1A1A1A',
    textAlign: 'center',
    fontWeight: '700',
    marginBottom: 2,
  },
  barcodeWrapper: { alignItems: 'center', marginVertical: 8 },
  barcodeContainer: {
    flexDirection: 'row',
    height: 36,
    alignItems: 'flex-end',
    gap: 1,
  },
  txnId: {
    fontFamily: MONO,
    fontSize: 8,
    color: '#888',
    textAlign: 'center',
    marginBottom: 4,
  },
  thankYou: {
    fontFamily: MONO_BOLD,
    fontSize: 10,
    color: '#1A1A1A',
    textAlign: 'center',
    fontWeight: '700',
    textTransform: 'uppercase',
    marginBottom: 4,
  },
  tapliTag: {
    fontFamily: MONO,
    fontSize: 8,
    color: '#888',
    textAlign: 'center',
  },
});
