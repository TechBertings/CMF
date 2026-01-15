import CompanyCodeDataUtils from '../../components/utils/CompanyCodeDataUtils';
const TermsOfPayment = () => {
  const config = {
    tableName: 'TermsOfPayment',
    title: 'Terms Of Payment',
    singularTitle: '',
    codePrefix: 'TP',
    codeField: 'TermsOfPaymentCode',
    nameField: 'TermsOfPayment',
    placeholder: 'e.g., DOWNPAYMENT '
  };

  return <CompanyCodeDataUtils config={config} />;
};

export default TermsOfPayment;