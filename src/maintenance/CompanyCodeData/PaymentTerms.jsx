import CompanyCodeDataUtils from '../../components/utils/CompanyCodeDataUtils';
const PaymentTerms = () => {
  const config = {
    tableName: 'PaymentTerms',
    title: 'Payment Terms',
    singularTitle: '',
    codePrefix: 'PT',
    codeField: 'PaymentTermsCode',
    nameField: 'PaymentTerms',
    placeholder: 'e.g., G-CASH, CASH, CREDIT CARD '
  };

  return <CompanyCodeDataUtils config={config} />;
};

export default PaymentTerms;